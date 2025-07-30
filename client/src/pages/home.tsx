import { useState } from "react";
import { useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Header } from "@/components/header";
import { BookCard } from "@/components/book-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import type { Book } from "@shared/schema";

const campuses = [
  { id: "pune", name: "Pune", icon: "fas fa-building" },
  { id: "kharghar", name: "Kharghar", icon: "fas fa-building" },
  { id: "thane", name: "Thane", icon: "fas fa-building" },
  { id: "navi_mumbai", name: "Navi Mumbai", icon: "fas fa-building" },
  { id: "nagpur", name: "Nagpur", icon: "fas fa-building" },
];

const featuredCollections = [
  {
    id: "ai",
    title: "Artificial Intelligence",
    description: "Comprehensive collection covering machine learning, deep learning, and AI applications in industry.",
    icon: "fas fa-robot",
    gradient: "from-blue-600 to-purple-700",
    resourceCount: "2,847",
  },
  {
    id: "iot",
    title: "IoT & Industry 4.0",
    description: "Latest research and practical guides on Internet of Things and smart manufacturing technologies.",
    icon: "fas fa-microchip",
    gradient: "from-green-600 to-teal-700",
    resourceCount: "1,923",
  },
  {
    id: "cybersecurity",
    title: "Cybersecurity",
    description: "Essential resources for cybersecurity professionals including ethical hacking and network security.",
    icon: "fas fa-shield-alt",
    gradient: "from-red-600 to-pink-700",
    resourceCount: "1,654",
  },
];

const libraryServices = [
  {
    title: "Digital Library Access",
    description: "24/7 access to digital resources, e-books, and online journals from anywhere.",
    icon: "fas fa-book-reader",
    color: "bg-rtmssu-blue/10 text-rtmssu-blue",
  },
  {
    title: "Inter-Campus Loans",
    description: "Request books from any RT-MSSU campus and have them delivered to your location.",
    icon: "fas fa-exchange-alt",
    color: "bg-rtmssu-orange/10 text-rtmssu-orange",
  },
  {
    title: "Research Support",
    description: "Expert librarians provide research assistance and resource recommendations.",
    icon: "fas fa-search",
    color: "bg-rtmssu-gold/10 text-rtmssu-gold",
  },
  {
    title: "Study Room Booking",
    description: "Reserve individual or group study spaces across all campus libraries.",
    icon: "fas fa-calendar-check",
    color: "bg-green-100 text-green-600",
  },
  {
    title: "Academic Support",
    description: "Workshops on information literacy and academic writing skills.",
    icon: "fas fa-graduation-cap",
    color: "bg-purple-100 text-purple-600",
  },
  {
    title: "Renewal Alerts",
    description: "Automated notifications for due dates, renewals, and hold requests.",
    icon: "fas fa-bell",
    color: "bg-indigo-100 text-indigo-600",
  },
];

export default function Home() {
  const [selectedCampus, setSelectedCampus] = useState<string>("");
  const [searchTerm, setSearchTerm] = useState("");
  const [searchCategory, setSearchCategory] = useState("");
  const [, navigate] = useLocation();

  const { data: stats } = useQuery({
    queryKey: ["/api/stats"],
  });

  const { data: recentBooks } = useQuery({
    queryKey: ["/api/books"],
    select: (books: Book[]) => books.slice(0, 4),
  });

  const { data: categories } = useQuery({
    queryKey: ["/api/categories"],
  });

  const handleSearch = () => {
    const params = new URLSearchParams();
    if (searchTerm) params.set("search", searchTerm);
    if (searchCategory) params.set("category", searchCategory);
    if (selectedCampus) params.set("campus", selectedCampus);
    
    navigate(`/catalog?${params.toString()}`);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-rtmssu-cream to-white">
      <Header />

      {/* Hero Section */}
      <section className="relative py-20 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-rtmssu-navy/95 to-rtmssu-blue/90"></div>
        <div 
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage: "url('https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?ixlib=rb-4.0.3&auto=format&fit=crop&w=1920&h=1080')",
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
        />
        
        <div className="relative container mx-auto px-6 text-center">
          <div className="max-w-4xl mx-auto">
            <h1 className="text-5xl md:text-6xl font-serif font-bold text-white mb-6 leading-tight">
              RT-MSSU Digital Library
            </h1>
            <p className="text-xl md:text-2xl text-rtmssu-cream mb-8 font-light">
              Empowering Skills-First Education Through Knowledge Access
            </p>
            <p className="text-lg text-gray-200 mb-12 max-w-3xl mx-auto leading-relaxed">
              Discover our comprehensive collection of academic resources across AI, IoT, Cybersecurity, and emerging technologies. Access books, journals, and digital materials from all RT-MSSU campuses.
            </p>

            {/* Campus Selection */}
            <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-8 mb-8 border border-white/20">
              <h3 className="text-xl font-serif text-white mb-6">Select Your Campus</h3>
              <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                {campuses.map((campus) => (
                  <button
                    key={campus.id}
                    onClick={() => setSelectedCampus(campus.id)}
                    className={`py-3 px-4 rounded-xl transition-all duration-300 hover:scale-105 font-medium ${
                      selectedCampus === campus.id
                        ? "bg-white/30 text-white"
                        : "bg-white/20 hover:bg-white/30 text-white"
                    }`}
                  >
                    <i className={`${campus.icon} mb-2 block text-rtmssu-gold`}></i>
                    {campus.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Quick Search */}
            <div className="bg-white rounded-2xl p-8 shadow-2xl max-w-4xl mx-auto">
              <div className="flex flex-col md:flex-row gap-4">
                <div className="flex-1">
                  <Input
                    type="text"
                    placeholder="Search books, authors, subjects..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="text-lg py-6 border-2 border-gray-200 focus:border-rtmssu-orange"
                  />
                </div>
                <Select value={searchCategory} onValueChange={setSearchCategory}>
                  <SelectTrigger className="w-full md:w-48 py-6 text-lg border-2 border-gray-200 focus:border-rtmssu-orange">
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
                  className="bg-rtmssu-orange hover:bg-rtmssu-burgundy text-white px-8 py-6 text-lg font-semibold"
                >
                  <i className="fas fa-search mr-2"></i>Search
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Quick Stats */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            <div className="text-center">
              <div className="w-16 h-16 bg-rtmssu-orange/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <i className="fas fa-books text-2xl text-rtmssu-orange"></i>
              </div>
              <div className="text-3xl font-bold text-rtmssu-navy mb-2">
                {stats?.totalBooks?.toLocaleString() || "0"}
              </div>
              <div className="text-gray-600">Total Books</div>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-rtmssu-blue/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <i className="fas fa-journal-whills text-2xl text-rtmssu-blue"></i>
              </div>
              <div className="text-3xl font-bold text-rtmssu-navy mb-2">1,245</div>
              <div className="text-gray-600">Digital Journals</div>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-rtmssu-gold/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <i className="fas fa-users text-2xl text-rtmssu-gold"></i>
              </div>
              <div className="text-3xl font-bold text-rtmssu-navy mb-2">
                {stats?.totalUsers?.toLocaleString() || "0"}
              </div>
              <div className="text-gray-600">Active Users</div>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <i className="fas fa-building text-2xl text-green-600"></i>
              </div>
              <div className="text-3xl font-bold text-rtmssu-navy mb-2">5</div>
              <div className="text-gray-600">Campus Libraries</div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Collections */}
      <section className="py-20 bg-gradient-to-b from-gray-50 to-white">
        <div className="container mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-serif font-bold text-rtmssu-navy mb-6">Featured Collections</h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Explore our curated collections aligned with RT-MSSU's skills-first approach to education
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {featuredCollections.map((collection) => (
              <Card key={collection.id} className="overflow-hidden hover:shadow-xl transition-shadow duration-300">
                <div className={`h-48 bg-gradient-to-br ${collection.gradient} relative overflow-hidden`}>
                  <div 
                    className="absolute inset-0 opacity-30"
                    style={{
                      backgroundImage: "url('https://images.unsplash.com/photo-1481627834876-b7833e8f5570?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=400')",
                      backgroundSize: "cover",
                      backgroundPosition: "center",
                    }}
                  />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <i className={`${collection.icon} text-4xl text-white`}></i>
                  </div>
                </div>
                <CardContent className="p-6">
                  <h3 className="text-xl font-serif font-bold text-rtmssu-navy mb-3">{collection.title}</h3>
                  <p className="text-gray-600 mb-4">{collection.description}</p>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-500">{collection.resourceCount} resources</span>
                    <Button 
                      variant="ghost"
                      className="text-rtmssu-orange hover:text-rtmssu-burgundy font-semibold p-0"
                      onClick={() => navigate(`/catalog?category=${collection.id}`)}
                    >
                      Explore <i className="fas fa-arrow-right ml-1"></i>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Recent Additions */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-6">
          <div className="flex justify-between items-center mb-12">
            <h2 className="text-4xl font-serif font-bold text-rtmssu-navy">Recent Additions</h2>
            <Button 
              variant="ghost"
              className="text-rtmssu-orange hover:text-rtmssu-burgundy font-semibold text-lg"
              onClick={() => navigate("/catalog")}
            >
              View All <i className="fas fa-arrow-right ml-2"></i>
            </Button>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {recentBooks?.map((book) => (
              <BookCard 
                key={book.id} 
                book={book} 
                showActions={false}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Library Services */}
      <section className="py-20 bg-gradient-to-br from-rtmssu-cream to-orange-50">
        <div className="container mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-serif font-bold text-rtmssu-navy mb-6">Library Services</h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Comprehensive support for your academic and research journey across all RT-MSSU campuses
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {libraryServices.map((service, index) => (
              <Card key={index} className="p-8 shadow-lg hover:shadow-xl transition-shadow duration-300 text-center">
                <div className={`w-16 h-16 ${service.color} rounded-full flex items-center justify-center mx-auto mb-6`}>
                  <i className={`${service.icon} text-2xl`}></i>
                </div>
                <h3 className="text-xl font-serif font-bold text-rtmssu-navy mb-4">{service.title}</h3>
                <p className="text-gray-600 mb-6">{service.description}</p>
                <Button 
                  variant="ghost"
                  className="text-rtmssu-orange hover:text-rtmssu-burgundy font-semibold"
                >
                  Learn More <i className="fas fa-arrow-right ml-1"></i>
                </Button>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-rtmssu-navy text-white py-16">
        <div className="container mx-auto px-6">
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8 mb-12">
            {/* University Info */}
            <div className="space-y-4">
              <div className="flex items-center space-x-3">
                <div className="w-12 h-12 relative">
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-8 h-8 bg-rtmssu-orange rounded-sm flex items-center justify-center">
                      <div className="w-4 h-4 bg-white rounded-full"></div>
                    </div>
                  </div>
                </div>
                <div>
                  <div className="text-rtmssu-orange font-bold text-sm">RT-MSSU</div>
                  <div className="text-xs text-gray-300">Digital Library</div>
                </div>
              </div>
              <p className="text-sm text-gray-300 leading-relaxed">
                Empowering Maharashtra's youth with skills-first education and comprehensive library resources across all campuses.
              </p>
              <div className="flex space-x-4">
                <a href="#" className="text-gray-300 hover:text-rtmssu-orange transition-colors">
                  <i className="fab fa-facebook-f"></i>
                </a>
                <a href="#" className="text-gray-300 hover:text-rtmssu-orange transition-colors">
                  <i className="fab fa-twitter"></i>
                </a>
                <a href="#" className="text-gray-300 hover:text-rtmssu-orange transition-colors">
                  <i className="fab fa-linkedin-in"></i>
                </a>
                <a href="#" className="text-gray-300 hover:text-rtmssu-orange transition-colors">
                  <i className="fab fa-instagram"></i>
                </a>
              </div>
            </div>

            {/* Quick Links */}
            <div>
              <h4 className="text-lg font-serif font-bold mb-4">Quick Links</h4>
              <ul className="space-y-2 text-sm">
                <li><a href="/catalog" className="text-gray-300 hover:text-rtmssu-orange transition-colors">Catalog Search</a></li>
                <li><a href="#" className="text-gray-300 hover:text-rtmssu-orange transition-colors">Digital Resources</a></li>
                <li><a href="#" className="text-gray-300 hover:text-rtmssu-orange transition-colors">Research Support</a></li>
                <li><a href="#" className="text-gray-300 hover:text-rtmssu-orange transition-colors">Study Spaces</a></li>
                <li><a href="#" className="text-gray-300 hover:text-rtmssu-orange transition-colors">Library Hours</a></li>
              </ul>
            </div>

            {/* Campus Libraries */}
            <div>
              <h4 className="text-lg font-serif font-bold mb-4">Campus Libraries</h4>
              <ul className="space-y-2 text-sm">
                {campuses.map((campus) => (
                  <li key={campus.id}>
                    <a href="#" className="text-gray-300 hover:text-rtmssu-orange transition-colors">
                      {campus.name} Campus
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Contact Info */}
            <div>
              <h4 className="text-lg font-serif font-bold mb-4">Contact</h4>
              <div className="space-y-3 text-sm">
                <div className="flex items-start space-x-3">
                  <i className="fas fa-map-marker-alt text-rtmssu-orange mt-1"></i>
                  <div className="text-gray-300">
                    <div>RT-MSSU Central Library</div>
                    <div>Navi Mumbai, Maharashtra</div>
                  </div>
                </div>
                <div className="flex items-center space-x-3">
                  <i className="fas fa-phone text-rtmssu-orange"></i>
                  <span className="text-gray-300">+91-22-XXXX-XXXX</span>
                </div>
                <div className="flex items-center space-x-3">
                  <i className="fas fa-envelope text-rtmssu-orange"></i>
                  <span className="text-gray-300">library@mssu.ac.in</span>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Bar */}
          <div className="border-t border-gray-600 pt-8">
            <div className="flex flex-col md:flex-row justify-between items-center">
              <div className="text-sm text-gray-300 mb-4 md:mb-0">
                <p>&copy; 2024 Ratan Tata Maharashtra State Skills University. All rights reserved.</p>
              </div>
              <div className="flex items-center space-x-6 text-sm">
                <a href="#" className="text-gray-300 hover:text-rtmssu-orange transition-colors">Privacy Policy</a>
                <a href="#" className="text-gray-300 hover:text-rtmssu-orange transition-colors">Terms of Use</a>
                <a href="#" className="text-gray-300 hover:text-rtmssu-orange transition-colors">Accessibility</a>
              </div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
