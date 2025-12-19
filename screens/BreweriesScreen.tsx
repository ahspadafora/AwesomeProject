import React, { useEffect, useState } from "react";
import { View, Text, FlatList, ActivityIndicator, StatusBar } from "react-native";
import { fetchBreweries } from "../services/OpenBreweryService";
import { Brewery } from "../services/OpenBreweryService";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";

export default function BreweriesScreen() {
    const [data, setData] = useState<Brewery[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        fetchBreweries()
        .then(setData)
        .catch(() => setError("Something went wrong"))
        .finally(() => setLoading(false));
    }, []);

    if (loading) return <ActivityIndicator style={{marginTop: 40}}/>;
    if (error) return <Text>{error}</Text>;

    return (
        <View style={{flex: 1, marginTop: 44}}>
            <FlatList
            data={data}
            keyExtractor={(item) => item.id}
            renderItem={({item}) => (
                <View style={{ padding: 12}}>
                    <Text style={{ fontWeight: "600"}}>{item.name}</Text>
                    <Text>{item.city}, {item.state}</Text>
                    <Text>{item.brewery_type}</Text>
                </View>
            )}
        />
        </View>
        
    );
};
