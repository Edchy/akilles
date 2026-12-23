import { Redirect, router } from "expo-router";
import { useState } from "react";
import { View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Segments } from "@/components/segments";
import { LinkButton } from "@/components/buttons";
import { useHideBar } from "@/components/bar-actions";
import type { FlipMode } from "@/components/flip-guide";
import { Text } from "@/components/text";
import { colors, fonts, font, space, radii, cardTop, PICTURE_WHITE } from "@/constants/theme";
import { holdOf, stretchById, type MobilityRoutine } from "@/data/conditioning";
import { RoutineCardTrial } from "./workout";

const routine: MobilityRoutine = {
  id: "flip_trial", name: "Card test", subtitle: "Try both ways to flip",
  moves: ["cat_cow", "hip_switch", "tree_pose"].map(id=>holdOf(stretchById(id)!)),
};

export default function CardTest() {
  const edges=useSafeAreaInsets();
  useHideBar();
  const [mode,setMode]=useState<FlipMode>("surface");
  const [move,setMove]=useState(routine.moves[0]);
  const [round,setRound]=useState(0);
  if (!__DEV__) return <Redirect href="/"/>;
  const index=routine.moves.findIndex(m=>m.id===move.id);
  return (
    <View style={{flex:1,paddingTop:edges.top+space.s,paddingBottom:edges.bottom+space.s,
      paddingHorizontal:space.s,alignSelf:"center",width:"100%",maxWidth:480,gap:space.s}}>
      <View style={{flexDirection:"row",alignItems:"center",gap:space.s}}>
        <View style={{flex:1}}>
          <Segments<FlipMode> options={[{value:"button",label:"A · Guide button"},{value:"surface",label:"B · Tap card"}]}
            value={mode} onChange={setMode} />
        </View>
        <LinkButton label="Done" onPress={()=>router.canGoBack()?router.back():router.replace("/")}/>
      </View>
      <View style={{flex:1,borderRadius:radii.corner,borderWidth:2,borderColor:colors.text,overflow:"hidden",backgroundColor:PICTURE_WHITE}}>
        <View style={{padding:space.m,backgroundColor:cardTop("mobility"),gap:space.xs}}>
          <Text ui style={{...font.caption,color:PICTURE_WHITE}}>MOBILITY   /   {index+1} OF {routine.moves.length}</Text>
          <Text style={{...font.title,color:PICTURE_WHITE,fontFamily:fonts.strong}}>{move.name}</Text>
        </View>
        <RoutineCardTrial key={round} routine={routine} barSpace={0} flipMode={mode}
          onMove={setMove} onStep={()=>{}} onFinish={()=>setRound(r=>r+1)}/>
      </View>
      <Text ui style={{...font.caption,color:colors.muted,textAlign:"center"}}>
        {mode==="button"?"Tap the card for the timer. Guide flips it.":"Tap the card for the guide. Use the timer button."}
      </Text>
    </View>
  );
}
