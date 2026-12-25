import unittest
from types import SimpleNamespace
from unittest.mock import Mock, patch

from fastapi.testclient import TestClient

from app.api.routes import ChatRequest, gemini_error_response
from app.core.config import Settings
from app.main import app


class ChatApiTests(unittest.TestCase):
    def setUp(self):
        self.client = TestClient(app)

    def test_api_health_endpoint(self):
        response = self.client.get("/api/health")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()["status"], "ok")

    def test_chat_requires_a_configured_gemini_key(self):
        with patch("app.api.routes.settings.gemini_api_key", ""):
            response = self.client.post(
                "/api/ai/chat",
                json={"messages": [{"role": "user", "content": "Explain gravity simply."}]},
            )

        self.assertEqual(response.status_code, 503)
        self.assertIn("GEMINI_API_KEY", response.json()["detail"])

    def test_chat_route_is_under_ai_prefix(self):
        response = self.client.post(
            "/api/chat",
            json={"messages": [{"role": "user", "content": "Explain gravity simply."}]},
        )
        self.assertEqual(response.status_code, 404)

    def test_deployed_frontend_origins_survive_custom_cors_setting(self):
        custom = Settings(cors_origins="http://localhost:3000")
        self.assertIn("https://appworld151-commits.github.io", custom.allowed_origins)
        self.assertIn("https://web-production-fd0595f2.up.railway.app", custom.allowed_origins)
        self.assertIn("http://localhost:3000", custom.allowed_origins)

    def test_github_pages_origin_passes_cors_preflight_for_chat(self):
        response = self.client.options(
            "/api/ai/chat",
            headers={
                "Origin": "https://appworld151-commits.github.io",
                "Access-Control-Request-Method": "POST",
                "Access-Control-Request-Headers": "content-type",
            },
        )
        self.assertEqual(response.status_code, 200)
        self.assertEqual(
            response.headers["access-control-allow-origin"],
            "https://appworld151-commits.github.io",
        )

    def test_railway_frontend_origin_passes_cors_preflight_for_chat(self):
        response = self.client.options(
            "/api/ai/chat",
            headers={
                "Origin": "https://web-production-fd0595f2.up.railway.app",
                "Access-Control-Request-Method": "POST",
                "Access-Control-Request-Headers": "content-type",
            },
        )
        self.assertEqual(response.status_code, 200)
        self.assertEqual(
            response.headers["access-control-allow-origin"],
            "https://web-production-fd0595f2.up.railway.app",
        )

    def test_chat_sends_prior_turns_to_gemini(self):
        model_call = Mock(return_value=SimpleNamespace(text="Gravity attracts objects with mass."))
        mock_client = SimpleNamespace(models=SimpleNamespace(generate_content=model_call))
        with (
            patch("app.api.routes.settings.gemini_api_key", "test-key"),
            patch("app.api.routes.genai.Client", return_value=mock_client),
        ):
            response = self.client.post(
                "/api/ai/chat",
                json={
                    "language": "English",
                    "messages": [
                        {"role": "user", "content": "What is gravity?"},
                        {"role": "assistant", "content": "It is an attractive force."},
                        {"role": "user", "content": "Explain that for a child."},
                    ],
                },
            )

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()["message"], "Gravity attracts objects with mass.")
        sent = model_call.call_args.kwargs
        self.assertEqual([message.role for message in sent["contents"]], ["user", "model", "user"])
        self.assertIn("Respond in English", sent["config"].system_instruction)

    def test_chat_rejects_assistant_as_final_turn(self):
        with self.assertRaises(ValueError):
            ChatRequest.model_validate({
                "messages": [{"role": "assistant", "content": "A response without a question."}],
            })

    def test_gemini_rate_limits_are_reported_as_retryable(self):
        status, message = gemini_error_response(
            SimpleNamespace(status_code=429)
        )
        self.assertEqual(status, 429)
        self.assertIn("rate limit", message)


if __name__ == "__main__":
    unittest.main()
