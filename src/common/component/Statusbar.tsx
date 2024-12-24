import React from 'react';
import {
  StyleSheet,
  View,
  StatusBar,
  SafeAreaView,
} from 'react-native';

const STATUSBAR_HEIGHT = StatusBar.currentHeight || 28;

const CustomStatusBar = (props:any) => {
  const { backgroundColor } = props;
  return (
    <View style={[styles.statusBar, { backgroundColor }]}>
      <SafeAreaView style={styles.safeArea}>
        <StatusBar
          translucent
          backgroundColor={backgroundColor}
          barStyle="dark-content"
          {...props}
        />
      </SafeAreaView>
    </View>
  );
};

const styles = StyleSheet.create({
  statusBar: {
    height: STATUSBAR_HEIGHT,
  },
  safeArea: {
    flex: 1,
  },
});

export default CustomStatusBar;
