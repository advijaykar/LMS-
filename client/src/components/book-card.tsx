import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type { Book } from "@shared/schema";

interface BookCardProps {
  book: Book;
  onReserve?: (bookId: string) => void;
  onBorrow?: (bookId: string) => void;
  showActions?: boolean;
}

export function BookCard({ book, onReserve, onBorrow, showActions = true }: BookCardProps) {
  const getStatusColor = (status: string) => {
    switch (status) {
      case "available":
        return "bg-green-100 text-green-800";
      case "checked_out":
        return "bg-red-100 text-red-800";
      case "reserved":
        return "bg-yellow-100 text-yellow-800";
      case "maintenance":
        return "bg-gray-100 text-gray-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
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

  return (
    <Card className="overflow-hidden hover:shadow-lg transition-shadow duration-300">
      <div className="h-64 bg-gradient-to-br from-rtmssu-blue to-rtmssu-navy flex items-center justify-center">
        <div className="text-center text-white p-4">
          <i className="fas fa-book text-3xl mb-2"></i>
          <div className="font-bold text-xs">BOOK COVER</div>
        </div>
      </div>
      <CardContent className="p-4">
        <h4 className="font-bold text-rtmssu-navy mb-2 line-clamp-2">{book.title}</h4>
        <p className="text-sm text-gray-600 mb-2">by {book.author}</p>
        {book.description && (
          <p className="text-xs text-gray-500 mb-3 line-clamp-2">{book.description}</p>
        )}
        <div className="flex items-center justify-between mb-3">
          <Badge className={getCampusColor(book.campus)}>
            {book.campus.replace("_", " ").replace(/\b\w/g, l => l.toUpperCase())}
          </Badge>
          <Badge className={getStatusColor(book.status)}>
            {book.status.replace("_", " ")}
          </Badge>
        </div>
        {book.availableCopies !== undefined && (
          <p className="text-xs text-gray-500 mb-3">
            {book.availableCopies} of {book.totalCopies} available
          </p>
        )}
        {showActions && (
          <div className="flex gap-2">
            {book.availableCopies && book.availableCopies > 0 ? (
              <Button 
                size="sm" 
                className="bg-rtmssu-orange hover:bg-rtmssu-burgundy text-white flex-1"
                onClick={() => onBorrow?.(book.id)}
              >
                Borrow
              </Button>
            ) : (
              <Button 
                size="sm" 
                variant="outline"
                className="border-rtmssu-orange text-rtmssu-orange hover:bg-rtmssu-orange hover:text-white flex-1"
                onClick={() => onReserve?.(book.id)}
              >
                Reserve
              </Button>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
