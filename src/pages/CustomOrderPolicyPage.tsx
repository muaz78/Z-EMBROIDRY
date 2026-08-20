import React from 'react';
import { ShieldCheck, Clock, FileText, CheckCircle2, RotateCcw } from 'lucide-react';

interface CustomOrderPolicyPageProps {
  onNavigate: (tab: string, param?: string) => void;
}

export const CustomOrderPolicyPage: React.FC<CustomOrderPolicyPageProps> = ({ onNavigate }) => {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      
      {/* Header */}
      <div className="text-center space-y-3 bg-[#1E1714] text-[#FAF8F5] p-10 sm:p-14 rounded-xl border border-[#D4AF37]/30 shadow-xl">
        <span className="text-[10px] uppercase font-bold tracking-widest text-[#D4AF37]">
          Transparency & Atelier Standards
        </span>
        <h1 className="text-3xl sm:text-4xl font-serif">Custom Embroidery Order Policy</h1>
        <p className="text-xs sm:text-sm text-[#C2B2A3] max-w-lg mx-auto">
          Please review our terms regarding bespoke commissions, quotation approvals, production lead times, and cancellations.
        </p>
      </div>

      <div className="bg-white p-6 sm:p-8 rounded-lg border border-[#E8D8CE] shadow-sm space-y-8 text-xs text-[#68584E] leading-relaxed">
        
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-sm font-bold text-[#2C221E] uppercase tracking-wider">
            <FileText className="w-4 h-4 text-[#8C6D58]" /> 1. Quotations & Pricing Transparency
          </div>
          <p>
            Upon receiving your custom request with artwork references, fabric preferences, and dimensions, our atelier generates a formal Quotation within 24–48 hours. Quotations include an itemized breakdown for base fabric, zari thread materials, handcraft labor hours, and finishing.
          </p>
          <p>
            Quotations remain valid for 14 calendar days from the date of issue.
          </p>
        </div>

        <div className="space-y-3 border-t border-[#E8D8CE] pt-6">
          <div className="flex items-center gap-2 text-sm font-bold text-[#2C221E] uppercase tracking-wider">
            <Clock className="w-4 h-4 text-[#8C6D58]" /> 2. Advance Deposit & Production Commencements
          </div>
          <p>
            Because each custom garment is uniquely handcrafted and hand-cut according to your specific measurements, production commences only after a <strong>50% advance deposit</strong> or full payment is received.
          </p>
          <p>
            The remaining 50% balance plus shipping charges (if applicable) must be cleared prior to final dispatch.
          </p>
        </div>

        <div className="space-y-3 border-t border-[#E8D8CE] pt-6">
          <div className="flex items-center gap-2 text-sm font-bold text-[#2C221E] uppercase tracking-wider">
            <RotateCcw className="w-4 h-4 text-[#8C6D58]" /> 3. Order Alterations & Cancellation Terms
          </div>
          <ul className="list-disc pl-5 space-y-1">
            <li><strong>Before Work Starts:</strong> Cancellations made before hand-tracing or fabric cutting (within 48 hours of deposit) are eligible for a full refund minus a 5% administrative fee.</li>
            <li><strong>During Production:</strong> Cancellations made once hand-stitching has begun are non-refundable, as materials and artisan labor hours are committed.</li>
            <li><strong>Design Adjustments:</strong> Minor color or thread adjustments can be accommodated during initial swatch approval. Major structural design changes after stitching starts may incur additional costs.</li>
          </ul>
        </div>

        <div className="space-y-3 border-t border-[#E8D8CE] pt-6">
          <div className="flex items-center gap-2 text-sm font-bold text-[#2C221E] uppercase tracking-wider">
            <ShieldCheck className="w-4 h-4 text-[#8C6D58]" /> 4. Quality Guarantee & Handcraft Variations
          </div>
          <p>
            Each piece is 100% hand-embroidered by artisan human hands. Slight variations in thread shading, bead placement, or motif symmetry are characteristic of genuine handmade craftsmanship and render each piece truly one-of-a-kind.
          </p>
        </div>

      </div>

      <div className="text-center pt-2">
        <button
          onClick={() => onNavigate('custom-embroidery')}
          className="px-8 py-3 bg-[#2C221E] hover:bg-[#8C6D58] text-white text-xs font-bold uppercase tracking-widest rounded shadow"
        >
          Proceed to Custom Embroidery Portal
        </button>
      </div>

    </div>
  );
};
