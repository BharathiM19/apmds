import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { sessionReplayService } from '../services/sessionReplayService';
import { advancedAnalyticsService } from '../services/advancedAnalyticsService';
import { wearableIntegrationService } from '../services/wearableIntegrationService';
import { useAuth } from '../contexts/AuthContext';

export default function AdvancedFeaturesHub() {
  const { user } = useAuth();
  const [analytics, setAnalytics] = useState(null);
  const [wearableStatus, setWearableStatus] = useState(null);
  const [sessions, setSessions] = useState([]);

  useEffect(() => {
    if (user) {
      loadUserData();
    }
  }, [user]);

  const loadUserData = async () => {
    try {
      const [analyticsData, deviceStatus, userSessions] = await Promise.all([
        advancedAnalyticsService.getComprehensiveAnalysis(user.uid),
        wearableIntegrationService.getDeviceStatus(user.uid),
        sessionReplayService.listUserSessions(user.uid)
      ]);

      setAnalytics(analyticsData);
      setWearableStatus(deviceStatus);
      setSessions(userSessions);
    } catch (error) {
      console.error('Error loading user data:', error);
    }
  };

  const connectWearable = async (deviceType) => {
    try {
      await wearableIntegrationService.connectDevice(user.uid, deviceType);
      const status = await wearableIntegrationService.getDeviceStatus(user.uid);
      setWearableStatus(status);
    } catch (error) {
      console.error('Error connecting wearable:', error);
    }
  };

  return (
    <div className="container mx-auto p-4 space-y-6">
      <h2 className="text-3xl font-bold mb-6">Advanced Features Hub</h2>
      
      {/* Analytics Section */}
      <Card>
        <CardHeader>
          <CardTitle>Advanced Analytics</CardTitle>
          <CardDescription>Your personalized learning insights</CardDescription>
        </CardHeader>
        <CardContent>
          {analytics && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <h4 className="font-semibold">Predicted Fluency Date</h4>
                <p>{analytics.predictedFluencyDate.toLocaleDateString()}</p>
              </div>
              <div>
                <h4 className="font-semibold">Confidence Score</h4>
                <p>{(analytics.confidenceScore * 100).toFixed(1)}%</p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Wearable Integration */}
      <Card>
        <CardHeader>
          <CardTitle>Wearable Integration</CardTitle>
          <CardDescription>Connect your wearable device for enhanced tracking</CardDescription>
        </CardHeader>
        <CardContent>
          {wearableStatus ? (
            <div>
              <p>Connected Device: {wearableStatus.deviceType}</p>
              <p>Last Sync: {wearableStatus.lastSync.toLocaleString()}</p>
            </div>
          ) : (
            <div className="flex gap-4">
              <Button onClick={() => connectWearable('appleWatch')}>Connect Apple Watch</Button>
              <Button onClick={() => connectWearable('wearOS')}>Connect Wear OS</Button>
              <Button onClick={() => connectWearable('fitbit')}>Connect Fitbit</Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Session Replays */}
      <Card>
        <CardHeader>
          <CardTitle>Practice Session Replays</CardTitle>
          <CardDescription>Review your past practice sessions</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {sessions.map((session) => (
              <div key={session.sessionId} className="p-4 border rounded-lg">
                <h4 className="font-semibold">{new Date(session.timestamp).toLocaleString()}</h4>
                <p>Duration: {session.duration} minutes</p>
                <Button variant="outline" size="sm">
                  Replay Session
                </Button>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}