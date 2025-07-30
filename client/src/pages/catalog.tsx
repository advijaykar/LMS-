import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Header } from "@/components/header";
import { BookCard } from "@/components/book-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import type { Book } from "@shared/schema";

export default function Catalog() {
  const [, setLocation] = useLocation();
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCampus, setSelectedCampus] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Parse URL parameters
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setSearchTerm(params.get("search") || "");
    setSelectedCampus(params.get("campus") || "");
    setSelectedCategory(params.get("category") || "");
  }, []);

  const { data: books, isLoading } = useQuery({
    queryKey: ["/api/books", { 
      campus: selectedCampus,
      search: searchTerm,
      categoryId: selectedCategory,
      limit: 20,
      offset: (currentPage - 1) * 20
    }],
  });

  const { data: categories } = useQuery({
    queryKey: ["/api/categories"],
  });

  const { data: user } = useQuery({
    queryKey: ["/api/user/profile"],
    enabled: !!localStorage.getItem("token"),
  });

  const borrowMutation = useMutation({
    mutationFn: async (bookId: string) => {
      const token = localStorage.getItem("token");
      if (!token) throw new Error("Please log in to borrow books");
      
      return apiRequest("POST", "/api/loans", { bookId }, {
        headers: { Authorization: `Bearer ${token}` }
      });
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Book borrowed successfully!",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/books"] });
      queryClient.invalidateQueries({ queryKey: ["/api/loans/my"] });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to borrow book",
        variant: "destructive",
      });
    },
  });

  const reserveMutation = useMutation({
    mutationFn: async (bookId: string) => {
      const token = localStorage.getItem("token");
      if (!token) throw new Error("Please log in to reserve books");
      
      return apiRequest("POST", "/api/reservations", { bookId }, {
        headers: { Authorization: `Bearer ${token}` }
      });
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Book reserved successfully!",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/reservations/my"] });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to reserve book",
        variant: "destructive",
      });
    },
  });

  const handleSearch = () => {
    const params = new URLSearchParams();
    if (searchTerm) params.set("search", searchTerm);
    if (selectedCategory) params.set("category", selectedCategory);
    if (selectedCampus) params.set("campus", selectedCampus);
    
    setLocation(`/catalog?${params.toString()}`);
    setCurrentPage(1);
  };

  const handleBorrow = (bookId: string) => {
    if (!user) {
      toast({
        title: "Login Required",
        description: "Please log in to borrow books",
        variant: "destructive",
      });
      setLocation("/login");
      return;
    }
    borrowMutation.mutate(bookId);
  };

  const handleReserve = (bookId: string) => {
    if (!user) {
      toast({
        title: "Login Required",
        description: "Please log in to reserve books",
        variant: "destructive",
      });
      setLocation("/login");
      return;
    }
    reserveMutation.mutate(bookId);
  };

  const campuses = [
    { id: "pune", name: "Pune" },
    { id: "kharghar", name: "Kharghar" },
    { id: "thane", name: "Thane" },
    { id: "navi_mumbai", name: "Navi Mumbai" },
    { id: "nagpur", name: "Nagpur" },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />

      <div className="container mx-auto px-6 py-8">
        {/* Search and Filters */}
        <Card className="mb-8">
          <CardContent className="p-6">
            <h2 className="text-2xl font-serif font-bold text-rtmssu-navy mb-6">Library Catalog</h2>
            
            <div className="grid md:grid-cols-4 gap-4 mb-6">
              <Input
                placeholder="Search books, authors..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="border-2 focus:border-rtmssu-orange"
              />
              
              <Select value={selectedCampus} onValueChange={setSelectedCampus}>
                <SelectTrigger className="border-2 focus:border-rtmssu-orange">
                  <SelectValue placeholder="All Campuses" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Campuses</SelectItem>
                  {campuses.map((campus) => (
                    <SelectItem key={campus.id} value={campus.id}>
                      {campus.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                <SelectTrigger className="border-2 focus:border-rtmssu-orange">
                  <SelectValue placeholder="All Categories" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  {categories?.map((category) => (
                    <SelectItem key={category.id} value={category.id}>
                      {category.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Button 
                onClick={handleSearch}
                className="bg-rtmssu-orange hover:bg-rtmssu-burgundy text-white"
              >
                <i className="fas fa-search mr-2"></i>Search
              </Button>
            </div>

            {/* Active Filters */}
            {(searchTerm || selectedCampus || selectedCategory) && (
              <div className="flex flex-wrap gap-2">
                {searchTerm && (
                  <div className="bg-rtmssu-blue/10 text-rtmssu-blue px-3 py-1 rounded-full text-sm flex items-center">
                    Search: "{searchTerm}"
                    <button 
                      onClick={() => setSearchTerm("")}
                      className="ml-2 hover:text-rtmssu-burgundy"
                    >
                      <i className="fas fa-times"></i>
                    </button>
                  </div>
                )}
                {selectedCampus && (
                  <div className="bg-rtmssu-orange/10 text-rtmssu-orange px-3 py-1 rounded-full text-sm flex items-center">
                    Campus: {campuses.find(c => c.id === selectedCampus)?.name}
                    <button 
                      onClick={() => setSelectedCampus("")}
                      className="ml-2 hover:text-rtmssu-burgundy"
                    >
                      <i className="fas fa-times"></i>
                    </button>
                  </div>
                )}
                {selectedCategory && (
                  <div className="bg-rtmssu-gold/10 text-rtmssu-gold px-3 py-1 rounded-full text-sm flex items-center">
                    Category: {categories?.find(c => c.id === selectedCategory)?.name}
                    <button 
                      onClick={() => setSelectedCategory("")}
                      className="ml-2 hover:text-rtmssu-burgundy"
                    >
                      <i className="fas fa-times"></i>
                    </button>
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Results */}
        {isLoading ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[...Array(8)].map((_, i) => (
              <Card key={i} className="animate-pulse">
                <div className="h-64 bg-gray-200"></div>
                <CardContent className="p-4">
                  <div className="h-4 bg-gray-200 rounded mb-2"></div>
                  <div className="h-3 bg-gray-200 rounded mb-2"></div>
                  <div className="h-3 bg-gray-200 rounded"></div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : books && books.length > 0 ? (
          <>
            <div className="flex justify-between items-center mb-6">
              <p className="text-gray-600">
                {books.length} books found
              </p>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
              {books.map((book: Book) => (
                <BookCard
                  key={book.id}
                  book={book}
                  onBorrow={handleBorrow}
                  onReserve={handleReserve}
                />
              ))}
            </div>

            {/* Pagination */}
            {books.length === 20 && (
              <div className="flex justify-center mt-8">
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                    disabled={currentPage === 1}
                  >
                    Previous
                  </Button>
                  <span className="flex items-center px-4">
                    Page {currentPage}
                  </span>
                  <Button
                    variant="outline"
                    onClick={() => setCurrentPage(currentPage + 1)}
                    disabled={books.length < 20}
                  >
                    Next
                  </Button>
                </div>
              </div>
            )}
          </>
        ) : (
          <Card className="text-center py-12">
            <CardContent>
              <i className="fas fa-search text-4xl text-gray-300 mb-4 block"></i>
              <h3 className="text-xl font-bold text-gray-600 mb-2">No books found</h3>
              <p className="text-gray-500 mb-4">
                Try adjusting your search criteria or browse all available books.
              </p>
              <Button 
                variant="outline"
                onClick={() => {
                  setSearchTerm("");
                  setSelectedCampus("");
                  setSelectedCategory("");
                  setLocation("/catalog");
                }}
              >
                Browse All Books
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
