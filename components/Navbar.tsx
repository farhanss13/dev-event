import Image from "next/image";
import Link from "next/link";

const Navbar = () => {
  return (
    <header>
      <nav className="flex justify-between items-center">
        
        <div className="flex items-center gap-2">
          <Image src="/logo.png" alt="Logo" height={24} width={24} />
          <p className="font-bold italic">DevEvent</p>
        </div>

        {/* RIGHT: Links */}
        <ul className="flex gap-6 list-none">
          <li><Link href="/">Home</Link></li>
          <li><Link href="/">Events</Link></li>
          <li><Link href="/">Create Event</Link></li>
        </ul>

      </nav>
    </header>
  );
};

export default Navbar;