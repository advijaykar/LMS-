import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Header } from "@/components/header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { format } from "date-fns";

export default function Dashboard() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: user } = useQuery({
    queryKey: ["/api/user/profile"],
  });

  const { data: loans } = useQuery({
    queryKey: ["/api/loans/my"],
  });

  const { data: reservations } = useQuery({
    queryKey: ["/api/reservations/my"],
  });

  const { data: roomBookings } = useQuery({
    queryKey: ["/api/room-bookings/my"],
  });

  const renewLoanMutation = useMutation({
    mutationFn: async (loanId: string) => {
      const token = localStorage.getItem("token");
      return apiRequest("PATCH", `/api/loans/${loanId}`, {
        renewalCount: 1,
        dueDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000), // 2 weeks from now
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Book renewed successfully!",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/loans/my"] });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to renew book",
        variant: "destructive",
      });
    },
  });

  const returnBookMutation = useMutation({
    mutationFn: async (loanId: string) => {
      const token = localStorage.getItem("token");
      return apiRequest("PATCH", `/api/loans/${loanId}`, {
        status: "returned",
        returnDate: new Date(),
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Book returned successfully!",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/loans/my"] });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to return book",
        variant: "destructive",
      });
    },
  });

  const getStatusColor = (status: string, dueDate?: string) => {
    if (status === "returned") return "bg-gray-100 text-gray-800";
    if (dueDate && new Date(dueDate) < new Date()) return "bg-red-100 text-red-800";
    return "bg-green-100 text-green-800";
  };

  const getStatusText = (status: string, dueDate?: string) => {
    if (status === "returned") return "Returned";
    if (dueDate && new Date(dueDate) < new Date()) return "Overdue";
    return "Active";
  };

  const getCampusColor = (campus: string) => {
    const colors = {
      pune: "bg-blue-100 text-blue-800",
      kharghar: "bg-purple-100 text-purple-800",
      thane: "bg-green-100 text-green-800",
      navi_mumbai: "bg-orange-100 text-orange-800",
      nagpur: "bg-red-100 text-red-800",
    };
    return colors[campus as keyof typeof colors] || "bg-gray-100 text-gray-800";
  };

  const activeLoans = loans?.filter(loan => loan.status === "active") || [];
  const overdueLoans = activeLoans.filter(loan => new Date(loan.dueDate) < new Date());
  const activeReservations = reservations?.filter(res => res.status === "active") || [];

  const totalFines = loans?.reduce((sum, loan) => sum + (loan.fine || 0), 0) || 0;

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="container mx-auto px-6 py-8">
          <Card className="text-center py-12">
            <CardContent>
              <i className="fas fa-lock text-4xl text-gray-300 mb-4 block"></i>
              <h3 className="text-xl font-bold text-gray-600 mb-2">Access Denied</h3>
              <p className="text-gray-500">Please log in to view your dashboard.</p>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />

      <div className="container mx-auto px-6 py-8">
        {/* Welcome Section */}
        <div className="mb-8">
          <h1 className="text-3xl font-serif font-bold text-rtmssu-navy mb-2">
            Welcome back, {user.firstName}!
          </h1>
          <p className="text-gray-600">
            Manage your library account and track your borrowed books.
          </p>
        </div>

        {/* Account Summary */}
        <div className="grid md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="p-6 text-center">
              <div className="text-2xl font-bold text-rtmssu-blue mb-2">
                {activeLoans.length}
              </div>
              <div className="text-sm text-gray-600">Active Loans</div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6 text-center">
              <div className="text-2xl font-bold text-rtmssu-orange mb-2">
                {activeReservations.length}
              </div>
              <div className="text-sm text-gray-600">Reservations</div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6 text-center">
              <div className="text-2xl font-bold text-red-600 mb-2">
                {overdueLoans.length}
              </div>
              <div className="text-sm text-gray-600">Overdue Items</div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6 text-center">
              <div className="text-2xl font-bold text-red-600 mb-2">
                ₹{totalFines}
              </div>
              <div className="text-sm text-gray-600">Outstanding Fines</div>
            </CardContent>
          </Card>
        </div>

        {/* Main Content */}
        <Tabs defaultValue="loans" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4 lg:w-[600px]">
            <TabsTrigger value="loans">Current Loans</TabsTrigger>
            <TabsTrigger value="reservations">Reservations</TabsTrigger>
            <TabsTrigger value="history">History</TabsTrigger>
            <TabsTrigger value="rooms">Study Rooms</TabsTrigger>
          </TabsList>

          <TabsContent value="loans" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-rtmssu-navy">
                  Current Loans ({activeLoans.length})
                </CardTitle>
              </CardHeader>
              <CardContent>
                {activeLoans.length === 0 ? (
                  <p className="text-gray-500 text-center py-8">
                    You have no active loans.
                  </p>
                ) : (
                  <div className="space-y-4">
                    {activeLoans.map((loan) => (
                      <div key={loan.id} className="border rounded-lg p-4">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <h4 className="font-bold text-rtmssu-navy mb-1">
                              {loan.book.title}
                            </h4>
                            <p className="text-sm text-gray-600 mb-2">
                              by {loan.book.author}
                            </p>
                            <div className="flex items-center gap-2 mb-2">
                              <Badge className={getCampusColor(loan.book.campus)}>
                                {loan.book.campus.replace("_", " ").replace(/\b\w/g, l => l.toUpperCase())}
                              </Badge>
                              <Badge className={getStatusColor(loan.status, loan.dueDate)}>
                                {getStatusText(loan.status, loan.dueDate)}
                              </Badge>
                            </div>
                            <p className="text-sm text-gray-500">
                              Due: {format(new Date(loan.dueDate), "MMM dd, yyyy")}
                            </p>
                            {loan.fine && loan.fine > 0 && (
                              <p className="text-sm text-red-600 font-semibold">
                                Fine: ₹{loan.fine}
                              </p>
                            )}
                          </div>
                          <div className="flex gap-2">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => renewLoanMutation.mutate(loan.id)}
                              disabled={renewLoanMutation.isPending || loan.renewalCount >= 2}
                            >
                              <i className="fas fa-redo mr-1"></i>
                              Renew
                            </Button>
                            <Button
                              size="sm"
                              className="bg-rtmssu-orange hover:bg-rtmssu-burgundy"
                              onClick={() => returnBookMutation.mutate(loan.id)}
                              disabled={returnBookMutation.isPending}
                            >
                              <i className="fas fa-check mr-1"></i>
                              Return
                            </Button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="reservations" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-rtmssu-navy">
                  Active Reservations ({activeReservations.length})
                </CardTitle>
              </CardHeader>
              <CardContent>
                {activeReservations.length === 0 ? (
                  <p className="text-gray-500 text-center py-8">
                    You have no active reservations.
                  </p>
                ) : (
                  <div className="space-y-4">
                    {activeReservations.map((reservation) => (
                      <div key={reservation.id} className="border rounded-lg p-4">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <h4 className="font-bold text-rtmssu-navy mb-1">
                              {reservation.book.title}
                            </h4>
                            <p className="text-sm text-gray-600 mb-2">
                              by {reservation.book.author}
                            </p>
                            <div className="flex items-center gap-2 mb-2">
                              <Badge className={getCampusColor(reservation.book.campus)}>
                                {reservation.book.campus.replace("_", " ").replace(/\b\w/g, l => l.toUpperCase())}
                              </Badge>
                              <Badge className="bg-yellow-100 text-yellow-800">
                                {reservation.status}
                              </Badge>
                            </div>
                            <p className="text-sm text-gray-500">
                              Reserved: {format(new Date(reservation.reservationDate), "MMM dd, yyyy")}
                            </p>
                            <p className="text-sm text-gray-500">
                              Expires: {format(new Date(reservation.expiryDate), "MMM dd, yyyy")}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="history" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-rtmssu-navy">Borrowing History</CardTitle>
              </CardHeader>
              <CardContent>
                {loans && loans.length === 0 ? (
                  <p className="text-gray-500 text-center py-8">
                    No borrowing history found.
                  </p>
                ) : (
                  <div className="space-y-4">
                    {loans?.map((loan) => (
                      <div key={loan.id} className="border rounded-lg p-4">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <h4 className="font-bold text-rtmssu-navy mb-1">
                              {loan.book.title}
                            </h4>
                            <p className="text-sm text-gray-600 mb-2">
                              by {loan.book.author}
                            </p>
                            <div className="flex items-center gap-2 mb-2">
                              <Badge className={getCampusColor(loan.book.campus)}>
                                {loan.book.campus.replace("_", " ").replace(/\b\w/g, l => l.toUpperCase())}
                              </Badge>
                              <Badge className={getStatusColor(loan.status, loan.dueDate)}>
                                {getStatusText(loan.status, loan.dueDate)}
                              </Badge>
                            </div>
                            <p className="text-sm text-gray-500">
                              Borrowed: {format(new Date(loan.loanDate), "MMM dd, yyyy")}
                            </p>
                            {loan.returnDate && (
                              <p className="text-sm text-gray-500">
                                Returned: {format(new Date(loan.returnDate), "MMM dd, yyyy")}
                              </p>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="rooms" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-rtmssu-navy">Study Room Bookings</CardTitle>
              </CardHeader>
              <CardContent>
                {roomBookings && roomBookings.length === 0 ? (
                  <p className="text-gray-500 text-center py-8">
                    No study room bookings found.
                  </p>
                ) : (
                  <div className="space-y-4">
                    {roomBookings?.map((booking) => (
                      <div key={booking.id} className="border rounded-lg p-4">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <h4 className="font-bold text-rtmssu-navy mb-1">
                              {booking.room.name}
                            </h4>
                            <p className="text-sm text-gray-600 mb-2">
                              Capacity: {booking.room.capacity}
                            </p>
                            <Badge className={getCampusColor(booking.room.campus)}>
                              {booking.room.campus.replace("_", " ").replace(/\b\w/g, l => l.toUpperCase())}
                            </Badge>
                            <p className="text-sm text-gray-500 mt-2">
                              {format(new Date(booking.startTime), "MMM dd, yyyy HH:mm")} - {format(new Date(booking.endTime), "HH:mm")}
                            </p>
                            {booking.purpose && (
                              <p className="text-sm text-gray-500">
                                Purpose: {booking.purpose}
                              </p>
                            )}
                          </div>
                          <Badge className="bg-green-100 text-green-800">
                            {booking.status}
                          </Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
