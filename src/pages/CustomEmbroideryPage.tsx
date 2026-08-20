import React, { useState } from 'react';
import { Upload, Sparkles, CheckCircle2, ShieldCheck, HelpCircle, FileText, ArrowRight, Clock, AlertCircle } from 'lucide-react';
import { customOrderService, storageService } from '../services';

interface CustomEmbroideryPageProps {
  onNavigate: (tab: string, param?: string) => void;
}

export const CustomEmbroideryPage: React.FC<CustomEmbroideryPageProps> = ({ onNavigate }) => {
  const [step, setStep] = useState<number>(1);
  const [submitting, setSubmitting] = useState(false);
  const [createdOrderCode, setCreatedOrderCode] = useState<string | null>(null);

  // Form State
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [itemType, setItemType] = useState('Bridal Dupatta');
  const [fabricType, setFabricType] = useState('Pure Raw Silk');
  const [fabricColor, setFabricColor] = useState('Ivory / Off-White');
  const [embroideryTechnique, setEmbroideryTechnique] = useState('Hand Zardozi & Dabka Work');
  const [dimensions, setDimensions] = useState('');
  const [budgetRange, setBudgetRange] = useState('₹5,000 - ₹10,000');
  const [deadlineDate, setDeadlineDate] = useState('');
  const [notes, setNotes] = useState('');
  const [artworkUrl, setArtworkUrl] = useState('');

  const fabrics = ['Pure Raw Silk', 'Organza', 'Pure Velvet', 'Chanderi Silk', 'Natural Linen', 'Georgette', 'Customer Provided Fabric'];
  const techniques = ['Hand Zardozi & Dabka', 'Resham Thread Work', 'Gota Patti & Beadwork', 'Monogram / Name Lettering', 'Kashmiri Aari Work', 'Spiegel / Mirror Work'];
  const itemTypes = ['Bridal Dupatta', 'Anarkali / Kurti Set', 'Blouse Piece', 'Groom Sherwani Panel', 'Personalized Potli Bag', 'Framed Artwork', 'Custom Cushion Cover'];

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = async () => {
        const fileData = reader.result as string;
        try {
          const res = await storageService.uploadFile(file.name, fileData);
          if (res.url) {
            setArtworkUrl(res.url);
          } else {
            setArtworkUrl(fileData);
          }
        } catch {
          setArtworkUrl(fileData);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      const created = await customOrderService.submitCustomOrder({
        customerName,
        customerEmail,
        customerPhone,
        category: itemType,
        productType: itemType,
        size: dimensions || 'Custom',
        threadColors: [fabricColor],
        placement: 'Front / All Over',
        dimensions,
        personalizationText: notes,
        instructions: `Fabric: ${fabricType}, Color: ${fabricColor}, Technique: ${embroideryTechnique}. Budget: ${budgetRange}, Deadline: ${deadlineDate}. Notes: ${notes}`,
        designFiles: artworkUrl ? [artworkUrl] : [],
      });

      if (created) {
        setCreatedOrderCode(created.requestCode);
        setStep(3); // Success step
      }
    } catch (err) {
      console.error('Custom order submission error', err);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-[#FAF8F5] min-h-screen py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-10">
        
        {/* Header Hero */}
        <div className="text-center space-y-3 bg-[#1E1714] text-[#FAF8F5] p-8 sm:p-12 rounded-xl border border-[#D4AF37]/30 shadow-xl">
          <span className="inline-flex items-center gap-1.5 text-[10px] uppercase font-bold tracking-widest text-[#D4AF37] bg-[#D4AF37]/10 px-3 py-1 rounded-full">
            <Sparkles className="w-3.5 h-3.5" /> Bespoke Atelier Studio
          </span>
          <h1 className="text-3xl sm:text-4xl font-serif">Custom Hand Embroidery Service</h1>
          <p className="text-xs sm:text-sm text-[#C2B2A3] max-w-xl mx-auto">
            Transform your sketches, monograms, family heirlooms, or bridal visions into handcrafted thread & zari artwork.
          </p>
        </div>

        {/* Wizard Progress Bar */}
        {step < 3 && (
          <div className="flex items-center justify-center gap-4 bg-white p-4 rounded-lg border border-[#E8D8CE]">
            <div className={`flex items-center gap-2 text-xs font-bold ${step >= 1 ? 'text-[#2C221E]' : 'text-[#8C6D58]'}`}>
              <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs ${step >= 1 ? 'bg-[#2C221E] text-white' : 'bg-gray-200'}`}>1</span>
              Design & Fabric Specifications
            </div>
            <div className="w-12 h-0.5 bg-[#E8D8CE]" />
            <div className={`flex items-center gap-2 text-xs font-bold ${step >= 2 ? 'text-[#2C221E]' : 'text-[#8C6D58]'}`}>
              <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs ${step >= 2 ? 'bg-[#2C221E] text-white' : 'bg-gray-200'}`}>2</span>
              Contact & Timeline Details
            </div>
          </div>
        )}

        {/* Step 1: Design & Specs */}
        {step === 1 && (
          <div className="bg-white p-6 sm:p-8 rounded-lg border border-[#E8D8CE] shadow-sm space-y-6">
            <h2 className="text-lg font-serif text-[#2C221E] font-medium border-b border-[#E8D8CE] pb-3">
              Step 1: Custom Artwork & Fabric Options
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* Item Type */}
              <div className="space-y-1.5">
                <label className="block text-xs font-bold uppercase text-[#8C6D58]">Garment / Item Type</label>
                <select
                  value={itemType}
                  onChange={(e) => setItemType(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-[#FAF8F5] border border-[#D8C3B5] rounded text-[#2C221E] focus:outline-none"
                >
                  {itemTypes.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>

              {/* Fabric Type */}
              <div className="space-y-1.5">
                <label className="block text-xs font-bold uppercase text-[#8C6D58]">Base Fabric Selection</label>
                <select
                  value={fabricType}
                  onChange={(e) => setFabricType(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-[#FAF8F5] border border-[#D8C3B5] rounded text-[#2C221E] focus:outline-none"
                >
                  {fabrics.map(f => <option key={f} value={f}>{f}</option>)}
                </select>
              </div>

              {/* Embroidery Technique */}
              <div className="space-y-1.5">
                <label className="block text-xs font-bold uppercase text-[#8C6D58]">Primary Hand Technique</label>
                <select
                  value={embroideryTechnique}
                  onChange={(e) => setEmbroideryTechnique(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-[#FAF8F5] border border-[#D8C3B5] rounded text-[#2C221E] focus:outline-none"
                >
                  {techniques.map(tech => <option key={tech} value={tech}>{tech}</option>)}
                </select>
              </div>

              {/* Color preference */}
              <div className="space-y-1.5">
                <label className="block text-xs font-bold uppercase text-[#8C6D58]">Fabric Color Shade</label>
                <input
                  type="text"
                  placeholder="e.g. Deep Crimson Red, Champagne Gold, Sage..."
                  value={fabricColor}
                  onChange={(e) => setFabricColor(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-[#FAF8F5] border border-[#D8C3B5] rounded text-[#2C221E] focus:outline-none"
                />
              </div>

            </div>

            {/* Upload Artwork Section */}
            <div className="space-y-2 pt-2">
              <label className="block text-xs font-bold uppercase text-[#8C6D58]">
                Upload Design Sketch / Reference Photo
              </label>
              
              <div className="border-2 border-dashed border-[#D8C3B5] rounded-lg p-6 text-center bg-[#FAF8F5] hover:border-[#8C6D58] transition-colors">
                {artworkUrl ? (
                  <div className="space-y-3">
                    <img src={artworkUrl} alt="Uploaded Artwork" className="max-h-48 mx-auto rounded border border-[#E8D8CE]" />
                    <button
                      type="button"
                      onClick={() => setArtworkUrl('')}
                      className="text-xs text-red-600 underline font-semibold"
                    >
                      Remove or Change Image
                    </button>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <Upload className="w-8 h-8 text-[#8C6D58] mx-auto" />
                    <p className="text-xs text-[#2C221E] font-semibold">
                      Drag and drop your motif or click to upload
                    </p>
                    <p className="text-[11px] text-[#8C6D58]">PNG, JPG, PDF up to 10MB accepted</p>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleFileUpload}
                      className="hidden"
                      id="artwork-upload"
                    />
                    <label
                      htmlFor="artwork-upload"
                      className="inline-block mt-2 px-4 py-2 bg-[#8C6D58] text-white text-xs font-bold uppercase rounded cursor-pointer hover:bg-[#2C221E]"
                    >
                      Choose File
                    </label>
                  </div>
                )}
              </div>
            </div>

            {/* Additional Design Instructions */}
            <div className="space-y-1.5">
              <label className="block text-xs font-bold uppercase text-[#8C6D58]">
                Design Notes & Specific Customization Requirements
              </label>
              <textarea
                rows={4}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Describe motif placement, monogram initials (e.g. 'A & S'), border heavy zardozi density, or custom size measurements..."
                className="w-full p-3 text-xs bg-[#FAF8F5] border border-[#D8C3B5] rounded text-[#2C221E] focus:outline-none"
              />
            </div>

            <div className="flex justify-end pt-4">
              <button
                onClick={() => setStep(2)}
                className="px-8 py-3 bg-[#2C221E] hover:bg-[#8C6D58] text-white text-xs font-bold uppercase tracking-widest rounded flex items-center gap-2 shadow-md transition-all"
              >
                Next Step <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Step 2: Contact, Budget & Timeline */}
        {step === 2 && (
          <form onSubmit={handleSubmit} className="bg-white p-6 sm:p-8 rounded-lg border border-[#E8D8CE] shadow-sm space-y-6">
            <h2 className="text-lg font-serif text-[#2C221E] font-medium border-b border-[#E8D8CE] pb-3">
              Step 2: Contact Details, Budget & Timeline
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              <div className="space-y-1.5">
                <label className="block text-xs font-bold uppercase text-[#8C6D58]">Your Full Name *</label>
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="e.g. Ananya Sharma"
                  className="w-full px-3 py-2 text-xs bg-[#FAF8F5] border border-[#D8C3B5] rounded text-[#2C221E]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-bold uppercase text-[#8C6D58]">Email Address *</label>
                <input
                  type="email"
                  required
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  placeholder="e.g. ananya@example.com"
                  className="w-full px-3 py-2 text-xs bg-[#FAF8F5] border border-[#D8C3B5] rounded text-[#2C221E]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-bold uppercase text-[#8C6D58]">WhatsApp / Phone Number *</label>
                <input
                  type="tel"
                  required
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="+91 98765 43210"
                  className="w-full px-3 py-2 text-xs bg-[#FAF8F5] border border-[#D8C3B5] rounded text-[#2C221E]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-bold uppercase text-[#8C6D58]">Target Budget Estimate</label>
                <select
                  value={budgetRange}
                  onChange={(e) => setBudgetRange(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-[#FAF8F5] border border-[#D8C3B5] rounded text-[#2C221E]"
                >
                  <option value="Under ₹5,000">Under ₹5,000</option>
                  <option value="₹5,000 - ₹10,000">₹5,000 - ₹10,000</option>
                  <option value="₹10,000 - ₹25,000">₹10,000 - ₹25,000</option>
                  <option value="₹25,000 - ₹50,000">₹25,000 - ₹50,000</option>
                  <option value="Above ₹50,000 (Bridal Couture)">Above ₹50,000 (Bridal Couture)</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-bold uppercase text-[#8C6D58]">Target Delivery Date</label>
                <input
                  type="date"
                  value={deadlineDate}
                  onChange={(e) => setDeadlineDate(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-[#FAF8F5] border border-[#D8C3B5] rounded text-[#2C221E]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-bold uppercase text-[#8C6D58]">Approximate Dimensions</label>
                <input
                  type="text"
                  placeholder="e.g. 2.5 meters dupatta / Size M Kurti"
                  value={dimensions}
                  onChange={(e) => setDimensions(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-[#FAF8F5] border border-[#D8C3B5] rounded text-[#2C221E]"
                />
              </div>

            </div>

            <div className="bg-[#FAF8F5] p-4 rounded border border-[#E8D8CE] flex items-start gap-3">
              <ShieldCheck className="w-5 h-5 text-[#8C6D58] flex-shrink-0 mt-0.5" />
              <div className="text-xs text-[#68584E] space-y-1">
                <p className="font-bold text-[#2C221E]">How our custom process works:</p>
                <p>1. Our master artisan reviews your specifications & reference images within 24 hours.</p>
                <p>2. You receive an itemized quotation (breakdown of fabric, zari thread cost & handcraft hours).</p>
                <p>3. Once approved, we begin stitching & share work-in-progress photos on WhatsApp!</p>
              </div>
            </div>

            <div className="flex justify-between pt-4">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="px-6 py-2.5 bg-gray-200 hover:bg-gray-300 text-[#2C221E] text-xs font-bold uppercase rounded"
              >
                Back
              </button>

              <button
                type="submit"
                disabled={submitting}
                className="px-8 py-3 bg-[#2C221E] hover:bg-[#8C6D58] text-white text-xs font-bold uppercase tracking-widest rounded shadow-md transition-all flex items-center gap-2"
              >
                {submitting ? 'Submitting Request...' : 'Submit Custom Order Request'}
              </button>
            </div>
          </form>
        )}

        {/* Step 3: Success Confirmation */}
        {step === 3 && (
          <div className="bg-white p-8 sm:p-12 rounded-lg border border-[#E8D8CE] shadow-lg text-center space-y-6">
            <CheckCircle2 className="w-16 h-16 text-green-700 mx-auto" />
            <div className="space-y-2">
              <h2 className="text-2xl font-serif text-[#2C221E]">Custom Order Request Submitted!</h2>
              <p className="text-xs text-[#68584E]">
                Your request has been received by our master embroidery artisans.
              </p>
            </div>

            <div className="bg-[#FAF8F5] p-6 rounded-lg border border-[#D4AF37]/50 inline-block text-left space-y-2 max-w-md mx-auto">
              <div className="flex justify-between items-center text-xs border-b border-[#E8D8CE] pb-2">
                <span className="text-[#8C6D58]">Tracking Code:</span>
                <span className="font-mono font-bold text-[#2C221E] text-sm">{createdOrderCode}</span>
              </div>
              <p className="text-[11px] text-[#68584E]">
                Save this code to track your custom order status online anytime.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row justify-center gap-4 pt-4">
              <button
                onClick={() => onNavigate('track', createdOrderCode || undefined)}
                className="px-6 py-3 bg-[#2C221E] text-white text-xs font-bold uppercase tracking-widest rounded hover:bg-[#8C6D58]"
              >
                Track Custom Order
              </button>
              <button
                onClick={() => onNavigate('shop')}
                className="px-6 py-3 border border-[#2C221E] text-[#2C221E] text-xs font-bold uppercase tracking-widest rounded hover:bg-[#FAF8F5]"
              >
                Explore Ready Collections
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
