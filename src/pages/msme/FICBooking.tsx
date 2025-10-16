import { useState } from "react";
import { Header } from "@/components/Header";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Calendar } from "@/components/ui/calendar";
import { toast } from "sonner";
import { Calendar as CalendarIcon, Clock, CheckCircle, XCircle, AlertCircle } from "lucide-react";

export default function FICBooking() {
  const [date, setDate] = useState<Date | undefined>(new Date());

  const existingBookings = [
    {
      id: 1,
      facility: "Sensory Lab A",
      date: "March 28, 2024",
      time: "10:00 AM - 2:00 PM",
      purpose: "Mango Juice Sensory Testing",
      status: "Approved",
    },
    {
      id: 2,
      facility: "Product Development Kitchen",
      date: "April 5, 2024",
      time: "9:00 AM - 5:00 PM",
      purpose: "New Recipe Development",
      status: "Pending",
    },
    {
      id: 3,
      facility: "Packaging Testing Room",
      date: "March 10, 2024",
      time: "2:00 PM - 4:00 PM",
      purpose: "Shelf Life Testing",
      status: "Declined",
    },
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    toast.success("Booking request submitted! We'll review and confirm shortly.");
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "Approved":
        return <CheckCircle className="h-4 w-4" />;
      case "Pending":
        return <Clock className="h-4 w-4" />;
      case "Declined":
        return <XCircle className="h-4 w-4" />;
      default:
        return <AlertCircle className="h-4 w-4" />;
    }
  };

  const getStatusClass = (status: string) => {
    switch (status) {
      case "Approved":
        return "badge-success";
      case "Pending":
        return "badge-warning";
      case "Declined":
        return "bg-destructive/10 text-destructive border border-destructive/20 px-3 py-1 rounded-full text-sm font-medium";
      default:
        return "badge-pending";
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Header userType="msme" userName="BusinessCorp" />
      
      <main className="container py-8 animate-fade-in">
        <div className="mb-8">
          <h1 className="text-4xl font-extrabold mb-2">Food Innovation Center Booking</h1>
          <p className="text-muted-foreground text-lg">
            Reserve FIC facilities for your research and development needs
          </p>
        </div>

        <div className="grid gap-8 lg:grid-cols-2">
          {/* Booking Form */}
          <Card className="border-2">
            <CardHeader>
              <CardTitle className="text-2xl font-bold">New Booking Request</CardTitle>
              <CardDescription className="text-base">
                Fill in the details to book a facility
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="facility" className="text-base font-semibold">Facility Type</Label>
                  <Select>
                    <SelectTrigger className="h-11">
                      <SelectValue placeholder="Select a facility" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="sensory-a">Sensory Lab A</SelectItem>
                      <SelectItem value="sensory-b">Sensory Lab B</SelectItem>
                      <SelectItem value="kitchen">Product Development Kitchen</SelectItem>
                      <SelectItem value="packaging">Packaging Testing Room</SelectItem>
                      <SelectItem value="storage">Cold Storage Unit</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label className="text-base font-semibold">Select Date</Label>
                  <Calendar
                    mode="single"
                    selected={date}
                    onSelect={setDate}
                    className="rounded-md border-2 pointer-events-auto"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="start-time" className="text-base font-semibold">Start Time</Label>
                    <Input id="start-time" type="time" className="h-11" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="end-time" className="text-base font-semibold">End Time</Label>
                    <Input id="end-time" type="time" className="h-11" />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="purpose" className="text-base font-semibold">Purpose</Label>
                  <Textarea
                    id="purpose"
                    placeholder="Describe the purpose of your booking..."
                    className="min-h-24"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="samples" className="text-base font-semibold">Number of Samples</Label>
                  <Input id="samples" type="number" placeholder="e.g., 10" className="h-11" />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="contact" className="text-base font-semibold">Contact Number</Label>
                  <Input id="contact" type="tel" placeholder="+1 (555) 000-0000" className="h-11" />
                </div>

                <Button type="submit" className="w-full h-12 font-semibold text-base">
                  <CalendarIcon className="mr-2 h-5 w-5" />
                  Submit Booking Request
                </Button>
              </form>
            </CardContent>
          </Card>

          {/* Existing Bookings */}
          <div className="space-y-6">
            <Card className="border-2">
              <CardHeader>
                <CardTitle className="text-2xl font-bold">Your Bookings</CardTitle>
                <CardDescription className="text-base">
                  View and manage your facility reservations
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {existingBookings.map((booking) => (
                  <div key={booking.id} className="p-4 rounded-lg border-2 hover:border-primary transition-colors">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <h3 className="font-bold text-lg">{booking.facility}</h3>
                        <p className="text-sm text-muted-foreground mt-1">{booking.purpose}</p>
                      </div>
                      <span className={`inline-flex items-center ${getStatusClass(booking.status)}`}>
                        {getStatusIcon(booking.status)}
                        <span className="ml-1">{booking.status}</span>
                      </span>
                    </div>
                    <div className="space-y-1 text-sm">
                      <div className="flex items-center text-muted-foreground">
                        <CalendarIcon className="h-4 w-4 mr-2" />
                        {booking.date}
                      </div>
                      <div className="flex items-center text-muted-foreground">
                        <Clock className="h-4 w-4 mr-2" />
                        {booking.time}
                      </div>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Info Card */}
            <Card className="border-2 border-primary/20 bg-accent">
              <CardHeader>
                <CardTitle className="text-lg font-bold">Booking Guidelines</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-sm">
                <p>• Bookings must be made at least 3 days in advance</p>
                <p>• Maximum booking duration: 8 hours per day</p>
                <p>• Cancellations accepted up to 24 hours before</p>
                <p>• Equipment must be cleaned after use</p>
                <p>• Additional fees may apply for specialized equipment</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
