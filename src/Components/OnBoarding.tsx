
import {useNavigation} from '@react-navigation/native';
import React, {useState} from 'react';
import {StyleSheet, View, Image, Text} from 'react-native';
import {TouchableOpacity} from 'react-native-gesture-handler';
import Swiper from 'react-native-swiper';
import Statusbar from '../common/component/Statusbar';
import color from '../common/consts/color';
import {WIDTH} from '../common/consts/config';
import {fontFamily, fontSizes, spacingSizes} from '../common/consts/size';

export default function Onboarding() {
  const Navigation = useNavigation<any>();
  const [isLastSlide, setIsLastSlide] = useState<any>(false);

  const handleIndexChanged = (index: any) => {
    if (index === 2) {
      setIsLastSlide(true);
    } else {
      setIsLastSlide(false);
    }
  };

  return (
    <View style={styles.container}>
      <Statusbar backgroundColor={color.white} />
      <View style={styles.main}>
        {/* <Head /> */}
      </View>
      <Swiper
        style={styles.swiperContainer}
        scrollEnabled={true}
        showsPagination={true}
        dotColor={color.lightBlue}
        activeDotColor={color.blue}
        onIndexChanged={handleIndexChanged}>
        {/* Slide 1 */}
        <View style={styles.slide}>
          <Image
            style={styles.imageContainer}
            resizeMode="contain"
            source={require('../assets/img/one.jpg')}
          />
          <Text style={styles.slideText}>Best Reasturant </Text>
         
        </View>
        {/* Slide 2 */}
        <View style={styles.slide}>
          <Image
            style={styles.imageContainer}
            resizeMode="contain"
            source={require('../assets/img/two.jpg')}
          />
          <Text style={styles.slideText}>Choose What You Want</Text>  
        </View>
        {/* Slide 3 */}
        <View style={styles.slide}>
          <Image
            style={styles.imageContainer}
            resizeMode="contain"
            source={require('../assets/img/three.jpg')}
          />
          <Text style={styles.slideText}>Place Your Order</Text>
        
        </View>
      </Swiper>
      {isLastSlide && (
        <TouchableOpacity
          onPress={() => {
            Navigation.navigate('Login');
          }}
          style={styles.skipButton}>
          <Text style={styles.skipButtonText}>Skip</Text>
        </TouchableOpacity>
      )}
      <View style={styles.borderBottom}></View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: color.white,
  },
  mainBox: {
    marginVertical: spacingSizes.large,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoImage: {
    width: 32,
    height: 32,
  },
  wishwaMartText: {
    color: color.black,
    fontFamily: fontFamily.regular,
    fontSize: fontSizes.large,
  },
  swiperContainer: {
    // flex: 0.2,
  },
  imageContainer: {
    flex: 1,
    width: WIDTH / 1.4,
    alignSelf: 'center',
  },
  borderBottom: {
    borderTopWidth: 1.5,
    borderColor: color.black,
    width: WIDTH / 2,
    alignSelf: 'center',
    // position: 'absolute',
    bottom: 5,
  },
  slideText: {
    color: color.black,
    fontFamily: fontFamily.bold,
    fontSize: fontSizes.large,
    textAlign: 'center',
    marginTop: spacingSizes.medium,
    marginBottom: spacingSizes.small,
    fontWeight: '800',
  },
  slide: {
    flex: 0.8,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  slideTextBottom: {
    fontSize: fontSizes.tiny,
    fontFamily: fontFamily.light,
    color: color.black,
  },
  main: {
    marginTop: spacingSizes.larger,
  },
  shadowBox: {
    // position: 'absolute',
    alignSelf:"flex-end",
    width: WIDTH/3.5,
    height: 150,
    bottom: 14,
    right: 0,
    // borderBottomLeftRadius:spacingSizes.xxlarge,
    borderTopLeftRadius:spacingSizes.xxlarge
  },
  skipButton: {
    position: 'absolute',
    backgroundColor: color.blue,
    right: 10,
    bottom: 20,
    padding: spacingSizes.medium,
    borderRadius: spacingSizes.small,
  },
  skipButtonText: {
    color: color.white,
    fontFamily: fontFamily.regular,
  },
});
