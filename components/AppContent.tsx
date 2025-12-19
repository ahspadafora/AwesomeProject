import { StyleSheet, Text, View } from 'react-native';

function AppContent() {
    return (
      <View style={styles.container}>
        <View style={styles.landingPage}>
          <Text style={styles.header}>Hello World!</Text>
          <Text style={styles.body}>
            React Native is a powerful framework for building native mobile apps using JavaScript and React.
            It allows developers to create cross-platform applications that run on both iOS and Android devices
            with a single codebase, offering native performance and access to device features.
          </Text>
        </View>
      </View>
    );
  }

  const styles = StyleSheet.create({
    container: {
      flex: 1,
    },
    landingPage: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      paddingHorizontal: 20,
    },
    header: {
      fontSize: 32,
      color: 'white',
      fontWeight: 'bold',
      marginBottom: 20,
      textAlign: 'center',
    },
    body: {
      fontSize: 16,
      color: 'white',
      textAlign: 'center',
      lineHeight: 24,
    },
  });

  export default AppContent;