import { IconSymbol } from '@/components/ui/IconSymbol';
import { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const CustomTabBar: React.FC<BottomTabBarProps> = ({ state, descriptors, navigation }) => {
  return (
    <SafeAreaView className='bg-white' edges={['bottom']}>
      <View className='w-full rounded-3xl h-20 overflow-hidden bg-white'>
        <View className='absolute bottom-5 left-0 w-full flex flex-row justify-around px-4 pt-3 pb-1.5 bg-white items-center'>
          {state.routes.map((route, index) => {
            const { options } = descriptors[route.key];
            const label = options.tabBarLabel !== undefined 
              ? options.tabBarLabel 
              : options.title !== undefined 
              ? options.title 
              : route.name;

            const isFocused = state.index === index;

            const onPress = () => {
              const event = navigation.emit({
                type: 'tabPress',
                target: route.key,
                canPreventDefault: true,
              });

              if (!isFocused && !event.defaultPrevented) {
                navigation.navigate(route.name);
              }
            };

            // Get icon name based on route
            const getIconName = (routeName: string) => {
              switch (routeName) {
                case 'index': return 'house.fill';
                case 'explore': return 'paperplane.fill';
                case 'account': return 'person.fill';
                default: return 'house.fill';
              }
            };

            return (
              <TouchableOpacity
                key={route.key}
                onPress={onPress}
				className='flex-1 flex items-center justify-center'
              >
                {isFocused ? (
                  <View className='bg-[rgba(83,157,243,0.37)] px-3 py-2 rounded-full flex items-center gap-1.5 flex-row'>
                    <IconSymbol 
                      name={getIconName(route.name)} 
                      color="#539df3" 
                      style={{ overflow: "hidden" }} 
                      size={24} 
                    />
                    <Text className='text-xs leading-4 font-medium font-[Poppins-Medium] text-[#539df3] text-left'>{label as string}</Text>
                  </View>
                ) : (
                  <IconSymbol 
                    name={getIconName(route.name)} 
                    color="#484C52" 
                    style={{maxWidth: "100%", overflow: "hidden" }} 
                    size={24} 
                  />
                )}
              </TouchableOpacity>
            );
          })}
        </View>
      </View>
    </SafeAreaView>
  );
};

export default CustomTabBar;
