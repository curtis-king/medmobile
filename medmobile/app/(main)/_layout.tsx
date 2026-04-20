/**
 * Layout principal avec Drawer +Tabs
 * Tabs essentiels: Home, Notifications, Profile
 * Drawer: Services, Historique, Rendez-vous, Dossier
 */

import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { createDrawerNavigator } from '@react-navigation/drawer';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';

import HomeScreen from '@/src/screens/HomeScreen';
import ProfileScreen from '@/src/screens/ProfileScreen';
import NotificationsScreen from '@/src/screens/NotificationsScreen';
import SyncDossierScreen from '@/src/screens/SyncDossierScreen';
import ServicesScreen from '@/src/screens/ServicesScreen';
import ServicesHistoryScreen from '@/src/screens/ServicesHistoryScreen';
import AppointmentsScreen from '@/src/screens/AppointmentsScreen';

const Drawer = createDrawerNavigator();
const Tab = createBottomTabNavigator();

const COLORS = {
  primary: '#0D9488',
  white: '#FFFFFF',
  textLight: '#9CA3AF',
  background: '#F3F4F6',
};

function withHeader(Component: React.ComponentType<any>, title: string) {
  return function WrappedComponent({ navigation, ...props }: any) {
    return (
      <View style={{ flex: 1, backgroundColor: COLORS.background }}>
        <View style={{
          flexDirection: 'row',
          alignItems: 'center',
          backgroundColor: COLORS.white,
          paddingTop: 50,
          paddingBottom: 15,
          paddingHorizontal: 15,
          borderBottomWidth: 1,
          borderBottomColor: '#E5E7EB',
        }}>
          <TouchableOpacity onPress={() => navigation.openDrawer()} style={{ padding: 8 }}>
            <Ionicons name="menu" size={26} color={COLORS.primary} />
          </TouchableOpacity>
          <Text style={{ flex: 1, fontSize: 20, fontWeight: 'bold', color: COLORS.primary, textAlign: 'center', marginRight: 34 }}>
            {title}
          </Text>
        </View>
        <Component {...props} navigation={navigation} />
      </View>
    );
  };
}

function MainTabsWithHeader({ navigation }: { navigation: any }) {
  return (
    <View style={{ flex: 1, backgroundColor: COLORS.background }}>
      <View style={{
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: COLORS.white,
        paddingTop: 50,
        paddingBottom: 15,
        paddingHorizontal: 15,
        borderBottomWidth: 1,
        borderBottomColor: '#E5E7EB',
      }}>
        <TouchableOpacity onPress={() => navigation.openDrawer()} style={{ padding: 8 }}>
          <Ionicons name="menu" size={26} color={COLORS.primary} />
        </TouchableOpacity>
        <Text style={{ flex: 1, fontSize: 20, fontWeight: 'bold', color: COLORS.primary, textAlign: 'center', marginRight: 34 }}>
          MEDCONNECT
        </Text>
      </View>
      <Tab.Navigator
        screenOptions={{
          headerShown: false,
          tabBarStyle: {
            backgroundColor: COLORS.white,
            borderTopWidth: 0,
            paddingBottom: 8,
            paddingTop: 8,
            height: 65,
          },
          tabBarLabelStyle: {
            fontSize: 11,
            fontWeight: '600',
            marginTop: 2,
          },
          tabBarActiveTintColor: COLORS.primary,
          tabBarInactiveTintColor: COLORS.textLight,
        }}
      >
        <Tab.Screen
          name="home"
          component={HomeScreen}
          options={{
            title: 'Accueil',
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="home" size={size} color={color} />
            ),
          }}
        />
        <Tab.Screen
          name="notifications"
          component={NotificationsScreen}
          options={{
            title: 'Alertes',
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="notifications" size={size} color={color} />
            ),
          }}
        />
        <Tab.Screen
          name="profile"
          component={ProfileScreen}
          options={{
            title: 'Profil',
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="person" size={size} color={color} />
            ),
          }}
        />
      </Tab.Navigator>
    </View>
  );
}

export default function AppLayout() {
  return (
    <Drawer.Navigator
      drawerContent={(props) => <DrawerContent {...props} />}
      screenOptions={{
        headerShown: false,
        drawerStyle: {
          backgroundColor: COLORS.background,
          width: 280,
        },
        drawerActiveTintColor: COLORS.primary,
        drawerInactiveTintColor: '#374151',
      }}
    >
      <Drawer.Screen
        name="main"
        component={MainTabsWithHeader}
        options={{
          drawerLabel: 'Accueil',
          headerShown: false,
          drawerIcon: ({ color, size }) => (
            <Ionicons name="home" size={size} color={color} />
          ),
        }}
      />
      <Drawer.Screen
        name="services"
        component={withHeader(ServicesScreen, 'Services')}
        options={{
          drawerLabel: 'Services',
          drawerIcon: ({ color, size }) => (
            <Ionicons name="medical" size={size} color={color} />
          ),
        }}
      />
      <Drawer.Screen
        name="services-history"
        component={withHeader(ServicesHistoryScreen, 'Historique')}
        options={{
          drawerLabel: 'Historique',
          drawerIcon: ({ color, size }) => (
            <Ionicons name="time" size={size} color={color} />
          ),
        }}
      />
      <Drawer.Screen
        name="appointments"
        component={withHeader(AppointmentsScreen, 'Rendez-vous')}
        options={{
          drawerLabel: 'Rendez-vous',
          drawerIcon: ({ color, size }) => (
            <Ionicons name="calendar" size={size} color={color} />
          ),
        }}
      />
      <Drawer.Screen
        name="dossier"
        component={withHeader(SyncDossierScreen, 'Dossier')}
        options={{
          drawerLabel: 'Dossier',
          drawerIcon: ({ color, size }) => (
            <Ionicons name="document-text" size={size} color={color} />
          ),
        }}
      />
    </Drawer.Navigator>
  );
}

function DrawerContent({ navigation }: { navigation: any }) {
  const menuItems = [
    { name: 'main', title: 'Accueil', icon: 'home' },
    { name: 'services', title: 'Services', icon: 'medical' },
    { name: 'services-history', title: 'Historique', icon: 'time' },
    { name: 'appointments', title: 'Rendez-vous', icon: 'calendar' },
    { name: 'dossier', title: 'Dossier Medical', icon: 'document-text' },
  ];

  return (
    <View style={{ flex: 1, paddingTop: 50 }}>
      <View style={{ padding: 20, borderBottomWidth: 1, borderBottomColor: '#E5E7EB' }}>
        <Text style={{ fontSize: 22, fontWeight: 'bold', color: COLORS.primary }}>
          MEDCONNECT
        </Text>
        <Text style={{ fontSize: 14, color: COLORS.textLight, marginTop: 4 }}>
          Menu
        </Text>
      </View>
      <View style={{ flex: 1, paddingTop: 10 }}>
        {menuItems.map((item) => (
          <TouchableOpacity
            key={item.name}
            onPress={() => navigation.navigate(item.name)}
            style={{
              paddingVertical: 15,
              paddingHorizontal: 20,
              flexDirection: 'row',
              alignItems: 'center',
            }}
          >
            <Ionicons name={item.icon as any} size={22} color="#374151" />
            <Text style={{ marginLeft: 15, fontSize: 16, color: '#374151' }}>
              {item.title}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}