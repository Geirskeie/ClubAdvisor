import * as Location from 'expo-location';
import { Club } from '../types';

export interface UserLocation {
  latitude: number;
  longitude: number;
  accuracy?: number;
}

export class LocationService {
  private static instance: LocationService;
  private userLocation: UserLocation | null = null;
  private locationPermissionGranted = false;

  static getInstance(): LocationService {
    if (!LocationService.instance) {
      LocationService.instance = new LocationService();
    }
    return LocationService.instance;
  }

  // Testmodus er fjernet – tjenesten bruker alltid ekte GPS når tillatelser er gitt

  async requestLocationPermission(): Promise<boolean> {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      this.locationPermissionGranted = status === 'granted';
      console.log('📍 Location permission:', status);
      return this.locationPermissionGranted;
    } catch (error) {
      console.error('Error requesting location permission:', error);
      return false;
    }
  }

  async getCurrentLocation(): Promise<UserLocation | null> {
    if (!this.locationPermissionGranted) {
      const hasPermission = await this.requestLocationPermission();
      if (!hasPermission) {
        return null;
      }
    }

    try {
      console.log('📡 Getting real GPS location...');
      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
        timeInterval: 5000,
        distanceInterval: 10,
      });

      this.userLocation = {
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
        accuracy: location.coords.accuracy || undefined,
      };

      console.log('📍 Real GPS location:', this.userLocation);
      return this.userLocation;
    } catch (error) {
      console.error('Error getting current location:', error);
      return null;
    }
  }

  /**
   * Calculate distance between two coordinates using Haversine formula
   * Returns distance in meters
   */
  calculateDistance(
    lat1: number,
    lon1: number,
    lat2: number,
    lon2: number
  ): number {
    const R = 6371e3; // Earth's radius in meters
    const φ1 = (lat1 * Math.PI) / 180;
    const φ2 = (lat2 * Math.PI) / 180;
    const Δφ = ((lat2 - lat1) * Math.PI) / 180;
    const Δλ = ((lon2 - lon1) * Math.PI) / 180;

    const a =
      Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
      Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    const distance = R * c;
    console.log(`📏 Distance calculated: ${Math.round(distance)}m from (${lat1}, ${lon1}) to (${lat2}, ${lon2})`);
    return distance;
  }

  /**
   * Check if user is within proximity of a club (default 100m)
   */
  async isWithinProximity(club: Club, maxDistance: number = 100): Promise<boolean> {
    const userLocation = await this.getCurrentLocation();
    if (!userLocation) {
      return false;
    }

    const distance = this.calculateDistance(
      userLocation.latitude,
      userLocation.longitude,
      club.coordinates.latitude,
      club.coordinates.longitude
    );

    const isWithin = distance <= maxDistance;
    console.log(`🎯 ${club.name}: ${Math.round(distance)}m away, within ${maxDistance}m? ${isWithin}`);
    return isWithin;
  }

  /**
   * Get distance to club in meters
   */
  async getDistanceToClub(club: Club): Promise<number | null> {
    const userLocation = await this.getCurrentLocation();
    if (!userLocation) {
      return null;
    }

    return this.calculateDistance(
      userLocation.latitude,
      userLocation.longitude,
      club.coordinates.latitude,
      club.coordinates.longitude
    );
  }

  /**
   * Get all clubs within proximity (default 100m)
   */
  async getNearbyClubs(clubs: Club[], maxDistance: number = 100): Promise<Club[]> {
    const userLocation = await this.getCurrentLocation();
    if (!userLocation) {
      return [];
    }

    const nearbyClubs = [];
    for (const club of clubs) {
      const distance = this.calculateDistance(
        userLocation.latitude,
        userLocation.longitude,
        club.coordinates.latitude,
        club.coordinates.longitude
      );

      if (distance <= maxDistance) {
        nearbyClubs.push(club);
      }
    }

    console.log(`🏢 Found ${nearbyClubs.length} clubs within ${maxDistance}m`);
    return nearbyClubs;
  }

  /**
   * Format distance for display
   */
  formatDistance(distanceInMeters: number): string {
    if (distanceInMeters < 1000) {
      return `${Math.round(distanceInMeters)}m unna`;
    } else {
      return `${(distanceInMeters / 1000).toFixed(1)}km unna`;
    }
  }

  /**
   * Check if location services are available
   */
  async isLocationAvailable(): Promise<boolean> {
    try {
      const hasPermission = await this.requestLocationPermission();
      if (!hasPermission) return false;

      const enabled = await Location.hasServicesEnabledAsync();
      return enabled;
    } catch {
      return false;
    }
  }

  getUserLocation(): UserLocation | null {
    return this.userLocation;
  }

  hasLocationPermission(): boolean {
    return this.locationPermissionGranted;
  }
} 