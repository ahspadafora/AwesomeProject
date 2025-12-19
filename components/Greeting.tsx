import React from 'react';
import { Text, View, StyleSheet } from 'react-native';


type GreetingProps = {
  name: string;
};

const Greeting = (props: GreetingProps) => {
  return (
    <View style={styles.container}>
      <Text style={styles.name}>Hello, {props.name}!</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  name: {
    fontSize: 20,
    fontWeight: 'bold',
    color: 'white'
  }
});

export default Greeting;