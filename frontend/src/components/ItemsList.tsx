import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, Search, Package, Calendar, MapPin, User, Phone } from 'lucide-react';
import { useGetLostItems, useGetFoundItems, useFindMatchesForLostItem, useFindMatchesForFoundItem } from '../hooks/useQueries';
import type { Item } from '../backend';

interface Props {
  onBack: () => void;
}

export default function ItemsList({ onBack }: Props) {
  const { data: lostItems = [], isLoading: loadingLost } = useGetLostItems();
  const { data: foundItems = [], isLoading: loadingFound } = useGetFoundItems();
  const [selectedLostItem, setSelectedLostItem] = useState<bigint | null>(null);
  const [selectedFoundItem, setSelectedFoundItem] = useState<bigint | null>(null);

  const { data: lostMatches = [] } = useFindMatchesForLostItem(selectedLostItem);
  const { data: foundMatches = [] } = useFindMatchesForFoundItem(selectedFoundItem);

  const formatDate = (timestamp: bigint) => {
    const date = new Date(Number(timestamp) / 1_000_000);
    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
  };

  const renderItem = (item: Item, isLost: boolean) => (
    <Card key={item.id.toString()} className="border-2 hover:shadow-lg transition-shadow">
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <Badge variant={isLost ? 'destructive' : 'default'}>
                {isLost ? 'Lost' : 'Found'}
              </Badge>
              <Badge variant="outline">{item.category}</Badge>
            </div>
            <CardTitle className="text-xl">{item.itemName}</CardTitle>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <MapPin className="w-4 h-4" />
          <span>{item.location}</span>
        </div>
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Calendar className="w-4 h-4" />
          <span>{formatDate(item.date)}</span>
        </div>
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <User className="w-4 h-4" />
          <span>{item.userName}</span>
        </div>
        <p className="text-sm text-muted-foreground line-clamp-2">{item.description}</p>
        <div className="flex items-center gap-2 text-sm">
          <Phone className="w-4 h-4" />
          <span className="font-medium">{item.contactInfo}</span>
        </div>
        <Button
          variant="outline"
          size="sm"
          className="w-full mt-2"
          onClick={() => {
            if (isLost) {
              setSelectedLostItem(item.id);
              setSelectedFoundItem(null);
            } else {
              setSelectedFoundItem(item.id);
              setSelectedLostItem(null);
            }
          }}
        >
          Find Matches ({isLost ? lostMatches.length : foundMatches.length})
        </Button>
      </CardContent>
    </Card>
  );

  const renderMatches = () => {
    const matches = selectedLostItem ? lostMatches : foundMatches;
    const selectedItem = selectedLostItem
      ? lostItems.find((i) => i.id === selectedLostItem)
      : foundItems.find((i) => i.id === selectedFoundItem);

    if (!selectedItem) return null;

    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold">
            Matches for: {selectedItem.itemName}
          </h3>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setSelectedLostItem(null);
              setSelectedFoundItem(null);
            }}
          >
            Clear
          </Button>
        </div>

        {matches.length === 0 ? (
          <Card className="border-2">
            <CardContent className="py-8 text-center text-muted-foreground">
              No matches found for this item
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {matches.map((match, index) => {
              const matchedItem = selectedLostItem ? match.foundItem : match.lostItem;
              return (
                <Card
                  key={index}
                  className={`border-2 ${match.isMatch ? 'border-green-500 bg-green-50/50' : ''}`}
                >
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <Badge variant={match.isMatch ? 'default' : 'secondary'}>
                            {match.similarityScore.toFixed(1)}% Match
                          </Badge>
                          {match.isMatch && (
                            <Badge className="bg-green-600">Confirmed Match</Badge>
                          )}
                        </div>
                        <CardTitle className="text-lg">{matchedItem.itemName}</CardTitle>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <MapPin className="w-4 h-4" />
                      <span>{matchedItem.location}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Calendar className="w-4 h-4" />
                      <span>{formatDate(matchedItem.date)}</span>
                    </div>
                    <p className="text-sm text-muted-foreground">{matchedItem.description}</p>
                    <div className="flex items-center gap-2 text-sm pt-2">
                      <Phone className="w-4 h-4" />
                      <span className="font-medium">{matchedItem.contactInfo}</span>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="max-w-6xl mx-auto">
      <Button variant="ghost" onClick={onBack} className="mb-4 gap-2">
        <ArrowLeft className="w-4 h-4" />
        Back to Dashboard
      </Button>

      <Card className="border-2 shadow-lg mb-6">
        <CardHeader>
          <CardTitle className="text-2xl">Browse Items</CardTitle>
          <CardDescription>View all reported lost and found items</CardDescription>
        </CardHeader>
      </Card>

      {(selectedLostItem || selectedFoundItem) && (
        <div className="mb-6">{renderMatches()}</div>
      )}

      <Tabs defaultValue="lost" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="lost" className="gap-2">
            <Search className="w-4 h-4" />
            Lost Items ({lostItems.length})
          </TabsTrigger>
          <TabsTrigger value="found" className="gap-2">
            <Package className="w-4 h-4" />
            Found Items ({foundItems.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="lost" className="mt-6">
          {loadingLost ? (
            <div className="text-center py-12">
              <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
              <p className="text-muted-foreground">Loading lost items...</p>
            </div>
          ) : lostItems.length === 0 ? (
            <Card className="border-2">
              <CardContent className="py-12 text-center text-muted-foreground">
                No lost items reported yet
              </CardContent>
            </Card>
          ) : (
            <div className="grid md:grid-cols-2 gap-6">
              {lostItems.map((item) => renderItem(item, true))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="found" className="mt-6">
          {loadingFound ? (
            <div className="text-center py-12">
              <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
              <p className="text-muted-foreground">Loading found items...</p>
            </div>
          ) : foundItems.length === 0 ? (
            <Card className="border-2">
              <CardContent className="py-12 text-center text-muted-foreground">
                No found items reported yet
              </CardContent>
            </Card>
          ) : (
            <div className="grid md:grid-cols-2 gap-6">
              {foundItems.map((item) => renderItem(item, false))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
