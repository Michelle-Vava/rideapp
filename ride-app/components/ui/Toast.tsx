import { useEffect, useRef, useState } from "react";
import { Animated, Text, View } from "react-native";
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { bottomContentPadding } from "../../lib/ui";
import { colors, radius, shadow } from "../../lib/theme";

type ToastT = { id: number; text: string; type?: "success" | "error" | "info" };

let pushFn: ((t: Omit<ToastT, "id">) => void) | null = null;

export function useToast() { 
  return { 
    show: (t: Omit<ToastT, "id">) => pushFn && pushFn(t) 
  }; 
}

export function ToastHost() {
  const [items, setItems] = useState<ToastT[]>([]);
  const insets = useSafeAreaInsets();
  
  useEffect(() => { 
    pushFn = (t) => setItems(s => [...s, { ...t, id: Date.now() }]); 
  }, []);
  
  return (
    <View pointerEvents="box-none" style={{ position: "absolute", left: 0, right: 0, bottom: bottomContentPadding(insets, 10) }}>
      {items.map(item => 
        <ToastItem 
          key={item.id} 
          {...item} 
          onDone={() => setItems(s => s.filter(x => x.id !== item.id))} 
        />
      )}
    </View>
  );
}

function ToastItem({ 
  text, 
  type = "info", 
  onDone 
}: { 
  text: string; 
  type?: "success" | "error" | "info"; 
  onDone: () => void 
}) {
  const a = useRef(new Animated.Value(0)).current;
  
  useEffect(() => {
    Animated.sequence([
      Animated.timing(a, { toValue: 1, duration: 160, useNativeDriver: true }),
      Animated.delay(1400),
      Animated.timing(a, { toValue: 0, duration: 160, useNativeDriver: true }),
    ]).start(onDone);
  }, []);
  
  const bg = type === "success" ? colors.success : type === "error" ? colors.danger : colors.info;
  
  return (
    <Animated.View style={{ 
      opacity: a, 
      transform: [{ 
        translateY: a.interpolate({ 
          inputRange: [0, 1], 
          outputRange: [12, 0] 
        }) 
      }], 
      alignSelf: "center" 
    }}>
      <View style={{ 
        backgroundColor: bg, 
        paddingHorizontal: 14, 
        paddingVertical: 10, 
        borderRadius: radius.md, 
        ...shadow.light 
      }}>
        <Text style={{ color: "#fff", fontWeight: "600" }}>{text}</Text>
      </View>
    </Animated.View>
  );
}