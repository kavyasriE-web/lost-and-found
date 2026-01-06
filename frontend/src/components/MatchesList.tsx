import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, Calendar, MapPin, Phone, TrendingUp } from 'lucide-react';
import { useGetAllMatches } from '../hooks/useQueries';

interface Props {
  onBack: () => void;
}

export default function MatchesList({ onBack }: Props) {
  const { data: matches = [], isLoading } = useGetAllMatches();

  const formatDate = (timestamp: bigint) => {
    const date = new Date(Number(timestamp) / 1_000_000);
    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
  };

  const confirmedMatches = matches.filter((m) => m.isMatch);
  const potentialMatches = matches.filter((m) => !m.isMatch && m.similarityScore >= 50);

  return (
    <div className="max-w-6xl mx-auto">
      <Button variant="ghost" onClick={onBack} className="mb-4 gap-2">
        <ArrowLeft className="w-4 h-4" />
        Back to Dashboard
      </Button>

      <Card className="border-2 shadow-lg mb-6">
        <CardHeader>
          <CardTitle className="text-2xl flex items-center gap-2">
            <TrendingUp className="w-6 h-6" />
            AI-Powered Matches
          </CardTitle>
          <CardDescription>
            View all potential matches between lost and found items
          </CardDescription>
        </CardHeader>
      </Card>

      {isLoading ? (
        <div className="text-center py-12">
          <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-muted-foreground">Analyzing matches...</p>
        </div>
      ) : (
        <div className="space-y-8">
          {confirmedMatches.length > 0 && (
            <div>
              <h3 className="text-xl font-semibold mb-4 flex items-center gap-2">
                <Badge className="bg-green-600">Confirmed Matches</Badge>
                <span className="text-sm text-muted-foreground">
                  ({confirmedMatches.length})
                </span>
              </h3>
              <div className="grid md:grid-cols-2 gap-6">
                {confirmedMatches.map((match, index) => (
                  <Card key={index} className="border-2 border-green-500 bg-green-50/50">
                    <CardHeader>
                      <div className="flex items-center justify-between mb-2">
                        <Badge className="bg-green-600">
                          {match.similarityScore.toFixed(1)}% Match
                        </Badge>
                        <Badge variant="outline">Likely Same Item</Badge>
                      </div>
                      <CardTitle className="text-lg">Match Found!</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="bg-white rounded-lg p-4 space-y-2">
                        <div className="flex items-center gap-2 text-sm font-semibold text-red-600">
                          <Badge variant="destructive" className="text-xs">Lost</Badge>
                          {match.lostItem.itemName}
                        </div>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <MapPin className="w-3 h-3" />
                          {match.lostItem.location}
                        </div>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <Calendar className="w-3 h-3" />
                          {formatDate(match.lostItem.date)}
                        </div>
                        <div className="flex items-center gap-2 text-sm">
                          <Phone className="w-3 h-3" />
                          <span className="font-medium">{match.lostItem.contactInfo}</span>
                        </div>
                      </div>

                      <div className="bg-white rounded-lg p-4 space-y-2">
                        <div className="flex items-center gap-2 text-sm font-semibold text-green-600">
                          <Badge className="bg-green-600 text-xs">Found</Badge>
                          {match.foundItem.itemName}
                        </div>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <MapPin className="w-3 h-3" />
                          {match.foundItem.location}
                        </div>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <Calendar className="w-3 h-3" />
                          {formatDate(match.foundItem.date)}
                        </div>
                        <div className="flex items-center gap-2 text-sm">
                          <Phone className="w-3 h-3" />
                          <span className="font-medium">{match.foundItem.contactInfo}</span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {potentialMatches.length > 0 && (
            <div>
              <h3 className="text-xl font-semibold mb-4 flex items-center gap-2">
                <Badge variant="secondary">Potential Matches</Badge>
                <span className="text-sm text-muted-foreground">
                  ({potentialMatches.length})
                </span>
              </h3>
              <div className="grid md:grid-cols-2 gap-6">
                {potentialMatches.map((match, index) => (
                  <Card key={index} className="border-2">
                    <CardHeader>
                      <div className="flex items-center justify-between mb-2">
                        <Badge variant="secondary">
                          {match.similarityScore.toFixed(1)}% Match
                        </Badge>
                      </div>
                      <CardTitle className="text-lg">Possible Match</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="bg-muted/50 rounded-lg p-4 space-y-2">
                        <div className="flex items-center gap-2 text-sm font-semibold">
                          <Badge variant="destructive" className="text-xs">Lost</Badge>
                          {match.lostItem.itemName}
                        </div>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <MapPin className="w-3 h-3" />
                          {match.lostItem.location}
                        </div>
                        <div className="flex items-center gap-2 text-sm">
                          <Phone className="w-3 h-3" />
                          <span className="font-medium">{match.lostItem.contactInfo}</span>
                        </div>
                      </div>

                      <div className="bg-muted/50 rounded-lg p-4 space-y-2">
                        <div className="flex items-center gap-2 text-sm font-semibold">
                          <Badge className="bg-green-600 text-xs">Found</Badge>
                          {match.foundItem.itemName}
                        </div>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <MapPin className="w-3 h-3" />
                          {match.foundItem.location}
                        </div>
                        <div className="flex items-center gap-2 text-sm">
                          <Phone className="w-3 h-3" />
                          <span className="font-medium">{match.foundItem.contactInfo}</span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {matches.length === 0 && (
            <Card className="border-2">
              <CardContent className="py-12 text-center text-muted-foreground">
                No matches found yet. Report items to start finding matches!
              </CardContent>
            </Card>
          )}
        </div>
      )}
    </div>
  );
}
