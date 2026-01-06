import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ArrowLeft, Package } from 'lucide-react';
import { useReportFoundItem, useGetCallerUserProfile } from '../hooks/useQueries';
import { toast } from 'sonner';

interface Props {
  onBack: () => void;
}

const CATEGORIES = [
  'Electronics',
  'Clothing',
  'Accessories',
  'Documents',
  'Keys',
  'Bags',
  'Jewelry',
  'Sports Equipment',
  'Books',
  'Other',
];

export default function ReportFoundItemForm({ onBack }: Props) {
  const [itemName, setItemName] = useState('');
  const [category, setCategory] = useState('');
  const [location, setLocation] = useState('');
  const [date, setDate] = useState('');
  const [description, setDescription] = useState('');
  const [contactInfo, setContactInfo] = useState('');

  const reportFoundItem = useReportFoundItem();
  const { data: userProfile } = useGetCallerUserProfile();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!itemName.trim() || !category || !location.trim() || !date || !description.trim() || !contactInfo.trim()) {
      toast.error('Please fill in all fields');
      return;
    }

    if (!userProfile) {
      toast.error('User profile not found');
      return;
    }

    try {
      const dateTime = BigInt(new Date(date).getTime() * 1_000_000);
      await reportFoundItem.mutateAsync({
        itemName: itemName.trim(),
        category,
        location: location.trim(),
        date: dateTime,
        description: description.trim(),
        contactInfo: contactInfo.trim(),
        user: userProfile.email,
      });
      toast.success('Found item reported successfully!');
      onBack();
    } catch (error) {
      toast.error('Failed to report item. Please try again.');
      console.error('Report error:', error);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <Button variant="ghost" onClick={onBack} className="mb-4 gap-2">
        <ArrowLeft className="w-4 h-4" />
        Back to Dashboard
      </Button>

      <Card className="border-2 shadow-lg">
        <CardHeader>
          <div className="w-16 h-16 bg-gradient-to-br from-green-500 to-emerald-500 rounded-2xl flex items-center justify-center mb-4">
            <Package className="w-8 h-8 text-white" />
          </div>
          <CardTitle className="text-2xl">Report Found Item</CardTitle>
          <CardDescription>
            Provide detailed information about the item you found to help reunite it with its owner
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="itemName">Item Name *</Label>
              <Input
                id="itemName"
                placeholder="e.g., iPhone 13 Pro"
                value={itemName}
                onChange={(e) => setItemName(e.target.value)}
                disabled={reportFoundItem.isPending}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="category">Category *</Label>
              <Select value={category} onValueChange={setCategory} disabled={reportFoundItem.isPending}>
                <SelectTrigger id="category">
                  <SelectValue placeholder="Select a category" />
                </SelectTrigger>
                <SelectContent>
                  {CATEGORIES.map((cat) => (
                    <SelectItem key={cat} value={cat}>
                      {cat}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="location">Location Found *</Label>
              <Input
                id="location"
                placeholder="e.g., Central Park, New York"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                disabled={reportFoundItem.isPending}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="date">Date Found *</Label>
              <Input
                id="date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                disabled={reportFoundItem.isPending}
                max={new Date().toISOString().split('T')[0]}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description *</Label>
              <Textarea
                id="description"
                placeholder="Provide detailed description including color, brand, distinctive features..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                disabled={reportFoundItem.isPending}
                rows={4}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="contactInfo">Contact Information *</Label>
              <Input
                id="contactInfo"
                placeholder="Phone number or email"
                value={contactInfo}
                onChange={(e) => setContactInfo(e.target.value)}
                disabled={reportFoundItem.isPending}
              />
            </div>

            <div className="flex gap-3 pt-4">
              <Button type="button" variant="outline" onClick={onBack} className="flex-1" disabled={reportFoundItem.isPending}>
                Cancel
              </Button>
              <Button type="submit" className="flex-1" disabled={reportFoundItem.isPending}>
                {reportFoundItem.isPending ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                    Reporting...
                  </>
                ) : (
                  'Report Found Item'
                )}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
