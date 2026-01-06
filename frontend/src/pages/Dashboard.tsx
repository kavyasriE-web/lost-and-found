import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Search, Package, Home, List } from 'lucide-react';
import ReportLostItemForm from '../components/ReportLostItemForm';
import ReportFoundItemForm from '../components/ReportFoundItemForm';
import ItemsList from '../components/ItemsList';
import MatchesList from '../components/MatchesList';

type View = 'home' | 'report-lost' | 'report-found' | 'items' | 'matches';

export default function Dashboard() {
  const [currentView, setCurrentView] = useState<View>('home');

  if (currentView === 'report-lost') {
    return <ReportLostItemForm onBack={() => setCurrentView('home')} />;
  }

  if (currentView === 'report-found') {
    return <ReportFoundItemForm onBack={() => setCurrentView('home')} />;
  }

  if (currentView === 'items') {
    return <ItemsList onBack={() => setCurrentView('home')} />;
  }

  if (currentView === 'matches') {
    return <MatchesList onBack={() => setCurrentView('home')} />;
  }

  return (
    <div className="max-w-6xl mx-auto">
      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold mb-2">Dashboard</h2>
        <p className="text-muted-foreground">
          Report lost or found items and discover AI-powered matches
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-6 mb-8">
        <Card className="border-2 hover:shadow-xl transition-all cursor-pointer group" onClick={() => setCurrentView('report-lost')}>
          <CardHeader>
            <div className="w-16 h-16 bg-gradient-to-br from-red-500 to-orange-500 rounded-2xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
              <Search className="w-8 h-8 text-white" />
            </div>
            <CardTitle className="text-xl">Report Lost Item</CardTitle>
            <CardDescription>
              Lost something? Report it here and we'll help you find it
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button className="w-full" variant="outline">
              Get Started
            </Button>
          </CardContent>
        </Card>

        <Card className="border-2 hover:shadow-xl transition-all cursor-pointer group" onClick={() => setCurrentView('report-found')}>
          <CardHeader>
            <div className="w-16 h-16 bg-gradient-to-br from-green-500 to-emerald-500 rounded-2xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
              <Package className="w-8 h-8 text-white" />
            </div>
            <CardTitle className="text-xl">Report Found Item</CardTitle>
            <CardDescription>
              Found something? Report it to help reunite it with its owner
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button className="w-full" variant="outline">
              Get Started
            </Button>
          </CardContent>
        </Card>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <Card className="border-2 hover:shadow-lg transition-shadow cursor-pointer" onClick={() => setCurrentView('items')}>
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <List className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <CardTitle className="text-lg">Browse Items</CardTitle>
                <CardDescription className="text-sm">View all reported items</CardDescription>
              </div>
            </div>
          </CardHeader>
        </Card>

        <Card className="border-2 hover:shadow-lg transition-shadow cursor-pointer" onClick={() => setCurrentView('matches')}>
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                <Search className="w-6 h-6 text-purple-600" />
              </div>
              <div>
                <CardTitle className="text-lg">View Matches</CardTitle>
                <CardDescription className="text-sm">See AI-powered matches</CardDescription>
              </div>
            </div>
          </CardHeader>
        </Card>
      </div>

      <Card className="mt-8 border-2">
        <CardHeader>
          <CardTitle>How It Works</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-4">
            <div className="w-8 h-8 bg-primary text-white rounded-full flex items-center justify-center flex-shrink-0 font-bold">
              1
            </div>
            <div>
              <h4 className="font-semibold mb-1">Report Your Item</h4>
              <p className="text-sm text-muted-foreground">
                Fill out a simple form with details about the lost or found item
              </p>
            </div>
          </div>
          <div className="flex gap-4">
            <div className="w-8 h-8 bg-primary text-white rounded-full flex items-center justify-center flex-shrink-0 font-bold">
              2
            </div>
            <div>
              <h4 className="font-semibold mb-1">AI Analyzes Matches</h4>
              <p className="text-sm text-muted-foreground">
                Our system compares your item with others using advanced similarity algorithms
              </p>
            </div>
          </div>
          <div className="flex gap-4">
            <div className="w-8 h-8 bg-primary text-white rounded-full flex items-center justify-center flex-shrink-0 font-bold">
              3
            </div>
            <div>
              <h4 className="font-semibold mb-1">Connect & Reunite</h4>
              <p className="text-sm text-muted-foreground">
                View matches and contact information to reunite items with their owners
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
