import React from "react";
import { useMemo, useRef } from "react";
import { View, Text, StyleSheet } from "react-native";
import { Delivery } from "../App";

type RowProps = {
    item: Delivery;
};

export const DeliveryRow = React.memo<RowProps>(({item}) => {
    // Render counter (helps you SEE re-render behavior)
    const renders = useRef(0);
    renders.current += 1;

    return (
        <View style={styles.row}>
            <View style={{flex: 1}}>
                <Text style={styles.rowTitle}>{item.title}</Text>
                <Text style={styles.rowSub}> Status: {item.status} * ETA: {item.etaMinutes}m</Text>
                <Text style={styles.rowTiny}>updated: {new Date(item.updatedAt).toLocaleTimeString()}</Text>
            </View>
            <Text>{renders.current}</Text>
        </View>
    )
});

const styles = StyleSheet.create({
    row: {
        padding: 12,
        borderBottomWidth: StyleSheet.hairlineWidth,
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
        width: 300,
    },
    rowTitle: { fontSize: 16, fontWeight: "600", color: 'green' },
    rowSub: { fontSize: 13, opacity: 0.8, marginTop: 2, color: 'green' },
    rowTiny: { fontSize: 11, opacity: 0.6, marginTop: 2, color: 'green' },
    renderBadge: {
        width: 34,
        textAlign: "center",
        fontWeight: "800",
        color: 'white',
        opacity: 0.7,
    },
})
