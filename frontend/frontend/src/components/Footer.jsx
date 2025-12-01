import React from "react";
 
function Footer() {
return(
    <div>
    <footer className="bg-slate-800/80 text-slate-300 py-12 backdrop-blur-lg border-t border-white/20">
          <div className="container mx-auto px-6 grid grid-cols-1 md:grid-cols-4 gap-8">
            <div><h3 className="text-xl font-bold text-white">CampusCore</h3><p className="mt-2 text-sm">Connecting talent with opportunity.</p></div>
            <div><h4 className="font-semibold text-white">Links</h4><ul className="mt-2 space-y-2"><li><a href="#home" className="hover:text-white transition-colors">Home</a></li><li><a href="#features" className="hover:text-white transition-colors">Features</a></li><li><a href="#features" className="hover:text-white transition-colors">About</a></li><li><a href="#faq" className="hover:text-white transition-colors">FAQ</a></li></ul></div>
            <div><h4 className="font-semibold text-white">Legal</h4><ul className="mt-2 space-y-2"><li><a href="#" className="hover:text-white transition-colors">Privacy Policy</a></li><li><a href="#" className="hover:text-white transition-colors">Terms of Service</a></li></ul></div>
            <div><h4 className="font-semibold text-white">Contact</h4><ul className="mt-2 space-y-2"><li><a href="#" className="hover:text-white transition-colors">contact@campuscore.com</a></li></ul></div>
          </div>
        </footer>
        <div className="bg-slate-900/80 py-4 text-center text-slate-400 text-sm backdrop-blur-lg">
          <p>&copy; {new Date().getFullYear()} CampusCore. All Rights Reserved.</p>
        </div>
</div>);
}
export default Footer;
