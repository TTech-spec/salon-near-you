import { Image } from 'expo-image';
import { Tabs } from 'expo-router';
import { Text } from 'react-native';
import { Pop } from '../../components/motion';
import { colors, fonts } from '../../constants/theme';

const icons = {
  home: require('../../assets/figma/nav-home.png'),
  bookings: require('../../assets/figma/nav-bookings.png'),
  favourites: require('../../assets/figma/nav-fav.png'),
  profile: require('../../assets/figma/nav-profile.png'),
};
const labels = { home: 'Home', bookings: 'Bookings', favourites: 'Favourites', profile: 'Profile' };

/** Figma "Bottom Nav Bar" (node 1:1287). */
export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={({ route }) => {
        const name = route.name as keyof typeof icons;
        return {
          headerShown: false,
          tabBarStyle: { borderTopLeftRadius: 10, borderTopRightRadius: 10, borderTopWidth: 0, height: 79, paddingTop: 8,
            shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 20, elevation: 8 },
          tabBarIcon: ({ focused }) => (
            <Pop trigger={focused}>
              <Image source={icons[name]} style={{ width: 24, height: 24 }} tintColor={focused ? colors.primary : colors.body} />
            </Pop>
          ),
          tabBarLabel: ({ focused }) => (
            <Text style={{ fontFamily: fonts.medium, fontSize: 10, marginTop: 4, color: focused ? colors.primary : colors.body }}>{labels[name]}</Text>
          ),
        };
      }}>
      <Tabs.Screen name="home" />
      <Tabs.Screen name="bookings" />
      <Tabs.Screen name="favourites" />
      <Tabs.Screen name="profile" />
    </Tabs>
  );
}
