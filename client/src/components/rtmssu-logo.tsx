import rtmssuLogoPath from "@assets/WhatsApp Image 2025-07-29 at 09.51.44_4e8cf3b6_1753848784338.jpg";

export function RTMSSULogo({ className = "" }: { className?: string }) {
  return (
    <div className={`flex items-center space-x-3 ${className}`}>
      <img 
        src={rtmssuLogoPath} 
        alt="RT-MSSU Logo" 
        className="w-16 h-16 object-contain"
      />
      <div className="flex flex-col">
        <div className="text-rtmssu-orange font-bold text-lg tracking-wider">RATAN TATA</div>
        <div className="text-rtmssu-blue font-bold text-sm tracking-wide">MAHARASHTRA STATE</div>
        <div className="text-rtmssu-orange font-bold text-sm tracking-wide">SKILLS UNIVERSITY</div>
        <div className="text-xs text-gray-600">Digital Library</div>
      </div>
    </div>
  );
}
