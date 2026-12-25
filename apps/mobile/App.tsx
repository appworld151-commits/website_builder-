import { StatusBar } from "expo-status-bar";
import { SafeAreaView, ScrollView, StyleSheet, Text, View } from "react-native";

const items = [
  { title: "Projects", detail: "Your websites in one workspace", icon: "▦" },
  { title: "AI Website", detail: "Describe an idea to start a draft", icon: "✦" },
  { title: "Templates", detail: "Explore starting points for a new site", icon: "◇" },
];

export default function App() {
  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar style="light" />
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.brandMark}><Text style={styles.brandIcon}>✦</Text></View>
        <Text style={styles.eyebrow}>APP WORLD</Text>
        <Text style={styles.title}>SORIX</Text>
        <Text style={styles.subtitle}>Your creative workspace, wherever you are.</Text>
        <View style={styles.hero}>
          <Text style={styles.heroLabel}>PHASE 1 · WORKSPACE</Text>
          <Text style={styles.heroTitle}>Build something{"\n"}remarkable.</Text>
          <Text style={styles.heroCopy}>Plan projects, explore templates and keep track of your website ideas.</Text>
        </View>
        {items.map((item) => <View key={item.title} style={styles.card}>
          <Text style={styles.cardIcon}>{item.icon}</Text>
          <View style={styles.cardText}><Text style={styles.cardTitle}>{item.title}</Text><Text style={styles.cardDetail}>{item.detail}</Text></View>
          <Text style={styles.arrow}>↗</Text>
        </View>)}
        <Text style={styles.footer}>AI-assisted website studio · App World Sorix</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe:{flex:1,backgroundColor:"#090b14"},container:{padding:24,paddingTop:34},brandMark:{width:46,height:46,borderRadius:16,backgroundColor:"#6254e8",alignItems:"center",justifyContent:"center",marginBottom:22},brandIcon:{color:"#fff",fontSize:23},eyebrow:{color:"#9295b5",fontSize:11,letterSpacing:4,fontWeight:"700"},title:{color:"#fff",fontSize:34,fontWeight:"900",letterSpacing:2},subtitle:{color:"#a5a8bd",fontSize:14,marginTop:8,marginBottom:28},hero:{padding:22,borderRadius:24,backgroundColor:"#171a2d",borderWidth:1,borderColor:"#303354",marginBottom:18},heroLabel:{color:"#a7a0ff",fontSize:10,fontWeight:"800",letterSpacing:2},heroTitle:{color:"#fff",fontSize:29,fontWeight:"800",lineHeight:35,marginTop:14},heroCopy:{color:"#aeb1c7",fontSize:13,lineHeight:20,marginTop:10},card:{flexDirection:"row",alignItems:"center",padding:17,borderRadius:18,backgroundColor:"#111525",borderWidth:1,borderColor:"#242a40",marginBottom:11},cardIcon:{color:"#aaa3ff",fontSize:23,width:38},cardText:{flex:1},cardTitle:{color:"#fff",fontWeight:"700",fontSize:15},cardDetail:{color:"#9298ae",fontSize:11,marginTop:4},arrow:{color:"#8886c9",fontSize:18},footer:{color:"#626a82",fontSize:10,textAlign:"center",marginTop:25}
});
