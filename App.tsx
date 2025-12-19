/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 *
 * @format
 */
import { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { Platform, StatusBar, StyleSheet, useColorScheme, Button, Text, View, FlatList, Pressable } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import AppContent from './components/AppContent';
import Greeting from './components/Greeting';
import {DeliveryRow} from './components/DeliveryRow';
import BreweriesScreen from './screens/BreweriesScreen';



function App() {
  const WS_PORT = 7071;

  const WS_HOST = Platform.OS === "android" ? "10.0.2.2" : "localhost";

  const isDarkMode = useColorScheme() === 'dark';
  
  const [mode, setMode] = useState<"BAD" | "GOOD">("BAD");
  const [running, setRunning] = useState(true);

  const initial = useMemo(() => makeInitialDelivers(200), []);
  const allIds = useMemo(() => initial.map(d => d.id), [initial]);

  // BAD state: array-of-objects
  const [badList, setBadList] = useState<Delivery[]>(initial);

  // GOOD state: normalized map + separate ordered ids
  const [byId, setById] = useState<Record<string, Delivery>>(() => {
    const map: Record<string, Delivery> = {};
    for (const d of initial) map[d.id] = d;
    return map;
  });

  const [orderedIds] = useState<string[]>(allIds);

  type DeliveryUpdate = Pick<Delivery, "id" | "etaMinutes" | "status" | "updatedAt">;

  const pendingUpdatesRef = useRef<DeliveryUpdate[]>([]);
  const flushTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const toggleMode = useCallback(() => {
    setMode(m => (m === "BAD" ? "GOOD" : "BAD"));
  }, []);

  const toggleRunning = useCallback(() => {
    setRunning(r => !r);
  }, []);

  useEffect(() => {
    if (!running) return;

    let ws: WebSocket | null = null;
    let reconnectTimer: ReturnType<typeof setTimeout> | null = null;
    let cancelled = false;

    const connect = () => {
      if (cancelled) return;

      ws = new WebSocket(`ws://${WS_HOST}:${WS_PORT}`);

      ws.onopen = () => {
        console.log("WS open");
      };

      ws.onmessage = (event) => {
        const msg = JSON.parse(event.data);

        if (msg.type === "delivery_update") {
          const u = msg.payload;

          pendingUpdatesRef.current.push(u);

          if (!flushTimerRef.current) {
            flushTimerRef.current = setTimeout(() => {
              const queued = pendingUpdatesRef.current;
              pendingUpdatesRef.current = [];
              flushTimerRef.current = null;

              setById((prev) => {
                const next = { ...prev };
                for (const upd of queued) {
                  const cur = next[upd.id];
                  if (!cur) continue;
                  next[upd.id] = { ...cur, ...upd }; 
                }
                return next;
              });
            }, 250);
          }
        }
      };

      ws.onerror = (e) => {
        console.log("WS error", e);
      };

      ws.onclose = () => {
        if (cancelled) return;
        console.log("WS closed, reconnecting...");
        reconnectTimer = setTimeout(connect, 1000);
      };
    };
    connect();

    return () => {
      cancelled = true;
      if (reconnectTimer) clearTimeout(reconnectTimer);
      if (ws) ws.close();
      if (flushTimerRef.current) clearTimeout(flushTimerRef.current);
      flushTimerRef.current = null;
      pendingUpdatesRef.current = [];
    }
  }, [running, WS_HOST, WS_PORT]);


  // useEffect(() => {
  //   if (!running) return;

  //   // Simulate server pushing updates ~10x/second
  //   const interval = setInterval(() => {
  //     const batch = generateUpdates(allIds);

  //     if (mode === "BAD") {
  //       // BAD: rebuild the whole array each tick (causes lots of re-renders)
  //       setBadList(prev => {
  //         const map = new Map(prev.map(d => [d.id, d] as const));
  //         for (const u of batch) {
  //           const current = map.get(u.id);
  //           if (!current) continue;
  //           map.set(u.id, {...current, ...u});
  //         }
  //         return Array.from(map.values());
  //       })
  //     } else {
  //       // GOOD: queue diffs and flush at a slower cadence (batching)
  //       pendingUpdatesRef.current.push(...batch);

  //       if (!flushTimerRef.current) {
  //         flushTimerRef.current = setTimeout(() => {
  //           const queued = pendingUpdatesRef.current;
  //           pendingUpdatesRef.current = [];
  //           flushTimerRef.current = null;

  //           setById(prev => {
  //             // apply only changed records
  //             const next = {...prev};
  //             for (const u of queued) {
  //               const cur = next[u.id];
  //               if (!cur) continue;
  //               next[u.id] = {...cur, ...u};
  //             }
  //             return next;
  //           });
  //         }, 250);
  //       }
  //     }
  //   }, 100);
  //   return () => {
  //     clearInterval(interval);
  //     if (flushTimerRef.current) clearTimeout(flushTimerRef.current);
  //     flushTimerRef.current = null;
  //     pendingUpdatesRef.current = [];
  //   };
  // }, [allIds, mode, running]);

  const data = useMemo(() => {
    if (mode === "BAD") return badList;
    return orderedIds
    .map(id => byId[id])
    .filter((x): x is Delivery => Boolean(x));
  }, [mode, badList, orderedIds, byId]);

  return (
    <SafeAreaProvider>
      <StatusBar></StatusBar>
      <BreweriesScreen/>
      {/* <View style={styles.container}>
        <View style={{height: 100}}></View>
        <Text style={{fontSize: 14, color: 'blue'}}>{mode}</Text>
        <Text style={{fontSize: 14, color: 'blue'}}>{running ? "ON" : "OFF"}</Text>
        <Pressable onPress={toggleMode}>
            <Text style={{fontSize: 34, color: 'green'}}>Toggle BAD/GOOD</Text>
        </Pressable>
          <Pressable onPress={toggleRunning}>
            <Text style={{fontSize: 14, color: 'green'}}>{running ? "Pause" : "Resume"}</Text>
          </Pressable>
      
        <Text style={{paddingHorizontal: 12}}>
          Tip: watch the small number on the right of each row (render count).
          In GOOD mode, only changing rows should count up rapidly.
        </Text>
     
      <FlatList
        data={data}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <DeliveryRow item={item} />}
        initialNumToRender={12}
        windowSize={7}
        maxToRenderPerBatch={12}
        updateCellsBatchingPeriod={50}
        removeClippedSubviews
      />
      </View> */}
    </SafeAreaProvider>
  );
}

type DeliveryStatus = 'NEW' | 'ASSIGNED' | 'PICKED_UP' | 'DELIVERED' | 'CANCELLED';

export type Delivery = {
  id: string;
  title: string;
  etaMinutes: number;
  status: DeliveryStatus;
  updatedAt: number;
}

const STATUSES: DeliveryStatus[] = [
  "NEW",
  "ASSIGNED",
  "PICKED_UP",
  "DELIVERED",
  "CANCELLED",
]

function randInt(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function makeInitialDelivers(count: number): Delivery[] {
  const now = Date.now();
  return Array.from({ length: count }).map((_, i) => ({
    id: `D-${i + 1}`,
    title: `Delivery #${i + 1}`,
    etaMinutes: randInt(10, 120),
    status: "NEW",
    updatedAt: now,
  }));
}
/**
 * Simulate a "server push" batch of updates: change 1-5 random deliveries.
 */

function generateUpdates(ids: string[]): Array<Pick<Delivery, "id" | "etaMinutes" | "status" | "updatedAt">> {
  const now = Date.now();
  const howMany = randInt(1, 5);
  const updates: Array<Pick<Delivery, "id" | "etaMinutes" | "status" | "updatedAt">> = [];

  for (let i = 0; i < howMany; i++) {
    const id = ids[randInt(0, ids.length - 1)];
    updates.push({
      id,
      etaMinutes: randInt(5, 180),
      status: STATUSES[randInt(0, STATUSES.length - 1)],
      updatedAt: now,
    });
  }
  return updates;
}

const styles = StyleSheet.create({
  container: {
    paddingVertical: 32,
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  count: {
    fontSize: 20,
    fontWeight: 'bold',
    color: 'green',
  },
});

export default App;
