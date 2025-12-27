import { useState, useRef, useEffect } from 'react';
import { Send, Sparkles, CheckCircle, XCircle, X } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';

interface Message {
  role: 'user' | 'assistant';
  content: string;
  extractedData?: Record<string, any>;
}

export default function AIAssistant() {
  const { profile } = useAuth();
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'assistant',
      content: "Hello! I'm your AI procurement assistant. Tell me what you need to purchase, and I'll help you create a detailed request for quotation (RFQ). For example, you can say: 'I need 500 LED bulbs for hotel rooms, delivery in Pokhara within 10 days, budget NPR 80 per unit'",
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [creatingRFQ, setCreatingRFQ] = useState(false);
  const [showRFQForm, setShowRFQForm] = useState(false);
  const [currentExtractedData, setCurrentExtractedData] = useState<Record<string, any> | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMessage = input.trim();
    setInput('');
    setLoading(true);

    setMessages(prev => [...prev, { role: 'user', content: userMessage }]);

    setTimeout(() => {
      const extracted = extractDataFromQuery(userMessage);

      const response = generateAIResponse(extracted);

      setMessages(prev => [
        ...prev,
        {
          role: 'assistant',
          content: response,
          extractedData: extracted,
        },
      ]);
      setLoading(false);
    }, 1500);
  };

  const extractDataFromQuery = (query: string): Record<string, any> => {
    const lowerQuery = query.toLowerCase();
    const extracted: Record<string, any> = {};

    const quantityMatch = query.match(/(\d+)\s*(?:units?|pieces?|pcs|items?)?/i);
    if (quantityMatch) {
      extracted.quantity = parseInt(quantityMatch[1]);
    }

    const budgetMatch = query.match(/(?:npr|rs\.?|रू\.?)\s*(\d+)/i);
    if (budgetMatch) {
      extracted.budget = parseInt(budgetMatch[1]);
    }

    const nepalCities = ['kathmandu', 'pokhara', 'lalitpur', 'bhaktapur', 'biratnagar', 'birgunj', 'dharan', 'hetauda'];
    const cityMatch = nepalCities.find(city => lowerQuery.includes(city));
    if (cityMatch) {
      extracted.deliveryLocation = cityMatch.charAt(0).toUpperCase() + cityMatch.slice(1);
    }

    const timelineMatch = query.match(/(\d+)\s*(?:days?|weeks?|months?)/i);
    if (timelineMatch) {
      extracted.timeline = timelineMatch[0];
    }

    const productMatch = query.match(/(?:need|want|require|looking for)\s+(?:\d+\s+)?([a-zA-Z\s]+?)(?:\s+for|\s+delivery|\s+within|\s+,|$)/i);
    if (productMatch) {
      extracted.product = productMatch[1].trim();
    }

    return extracted;
  };

  const generateAIResponse = (data: Record<string, any>): string => {
    const hasData = Object.keys(data).length > 0;

    if (!hasData) {
      return "I'd like to help you create an RFQ. Could you provide more details? Please include:\n\n• What product you need\n• Quantity required\n• Your budget (in NPR)\n• Delivery location\n• Timeline/deadline\n\nFor example: 'I need 100 office chairs, budget NPR 5000 each, delivery in Kathmandu within 2 weeks'";
    }

    let response = "Great! I've extracted the following information from your request:\n\n";

    if (data.product) response += `📦 Product: ${data.product}\n`;
    if (data.quantity) response += `🔢 Quantity: ${data.quantity} units\n`;
    if (data.budget) response += `💰 Budget: NPR ${data.budget} per unit\n`;
    if (data.deliveryLocation) response += `📍 Delivery: ${data.deliveryLocation}\n`;
    if (data.timeline) response += `⏰ Timeline: Within ${data.timeline}\n`;

    const missing = [];
    if (!data.product) missing.push('product name');
    if (!data.quantity) missing.push('quantity');
    if (!data.budget) missing.push('budget');
    if (!data.deliveryLocation) missing.push('delivery location');

    if (missing.length > 0) {
      response += `\n⚠️ Missing information: ${missing.join(', ')}\n`;
      response += `\nPlease provide these details so I can create a complete RFQ for you.`;
    } else {
      response += `\n✅ Your RFQ looks complete! Would you like me to:\n1. Create this RFQ and publish it to vendors\n2. Add more details or specifications\n3. Adjust any of the information above`;
    }

    return response;
  };

  const handleCreateRFQ = (extractedData: Record<string, any>) => {
    setCurrentExtractedData(extractedData);
    setShowRFQForm(true);
  };

  const handleSubmitRFQ = async (formData: any) => {
    if (!profile) return;

    setCreatingRFQ(true);
    try {
      // Get buyer profile
      const { data: buyerProfile, error: buyerError } = await supabase
        .from('buyer_profiles')
        .select('id')
        .eq('user_id', profile.id)
        .maybeSingle();

      if (buyerError || !buyerProfile) {
        alert('Error: Buyer profile not found. Please contact support.');
        setCreatingRFQ(false);
        return;
      }

      // Generate RFQ number
      const rfqNumber = `RFQ-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;

      // Calculate deadline from timeline
      let deadline: string | null = null;
      if (formData.timeline) {
        const timelineMatch = formData.timeline.match(/(\d+)\s*(day|week|month)/i);
        if (timelineMatch) {
          const amount = parseInt(timelineMatch[1]);
          const unit = timelineMatch[2].toLowerCase();
          const days = unit === 'month' ? amount * 30 : unit === 'week' ? amount * 7 : amount;
          deadline = new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString();
        }
      }

      // Create RFQ
      const { data: rfq, error: rfqError } = await supabase
        .from('rfqs')
        .insert({
          buyer_id: buyerProfile.id,
          rfq_number: rfqNumber,
          title: formData.title || `${formData.product || 'Product'} Request`,
          description: formData.description || `Request for ${formData.quantity || 1} ${formData.product || 'items'}`,
          ai_extracted_data: currentExtractedData || {},
          quantity: formData.quantity || 1,
          budget_min: formData.budget ? formData.budget * 0.9 : null,
          budget_max: formData.budget ? formData.budget * 1.1 : null,
          delivery_city: formData.deliveryLocation || null,
          delivery_district: formData.deliveryLocation || null,
          deadline: deadline,
          status: 'draft',
          admin_approved: false,
          ai_confidence_score: Object.keys(currentExtractedData || {}).length > 3 ? 0.8 : 0.5,
        })
        .select()
        .single();

      if (rfqError) {
        alert(`Error creating RFQ: ${rfqError.message}`);
      } else {
        setMessages(prev => [
          ...prev,
          {
            role: 'assistant',
            content: `✅ RFQ created successfully!\n\nRFQ Number: ${rfqNumber}\nStatus: Draft\n\nYou can now review and publish it from the "My RFQs" section.`,
          },
        ]);
        setShowRFQForm(false);
        setCurrentExtractedData(null);
      }
    } catch (error: any) {
      alert(`Error: ${error.message}`);
    } finally {
      setCreatingRFQ(false);
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-6rem)]">
      <div className="bg-gradient-to-r from-blue-600 to-blue-700 rounded-t-2xl p-6 text-white">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center">
            <Sparkles className="h-6 w-6" />
          </div>
          <div>
            <h3 className="font-bold text-lg">AI Procurement Assistant</h3>
            <p className="text-sm text-blue-100">Powered by advanced AI - Just describe what you need</p>
          </div>
        </div>
      </div>

      <div className="flex-1 bg-white rounded-b-2xl shadow-lg overflow-hidden flex flex-col">
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {messages.map((message, index) => (
            <div
              key={index}
              className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[80%] rounded-2xl px-4 py-3 ${
                  message.role === 'user'
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 text-gray-900'
                }`}
              >
                <p className="whitespace-pre-line leading-relaxed">{message.content}</p>

                {message.extractedData && Object.keys(message.extractedData).length > 0 && (
                  <div className="mt-3 pt-3 border-t border-gray-300">
                    <button
                      onClick={() => handleCreateRFQ(message.extractedData!)}
                      className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors"
                    >
                      Create RFQ from this data
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}

          {loading && (
            <div className="flex justify-start">
              <div className="bg-gray-100 rounded-2xl px-4 py-3">
                <div className="flex gap-1">
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                </div>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        <div className="border-t border-gray-200 p-4 bg-gray-50">
          <form onSubmit={handleSubmit} className="flex gap-3">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Describe what you need to purchase..."
              className="flex-1 px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              disabled={loading}
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="px-6 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center gap-2"
            >
              <Send className="h-5 w-5" />
              <span className="font-medium">Send</span>
            </button>
          </form>
          <p className="text-xs text-gray-500 mt-2 text-center">
            Example: "I need 200 LED bulbs for office, budget NPR 100 each, delivery in Kathmandu within 7 days"
          </p>
        </div>
      </div>

      <div className="mt-6 grid md:grid-cols-3 gap-4">
        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-200">
          <h4 className="font-semibold text-sm mb-2 text-gray-900">Quick Templates</h4>
          <button
            onClick={() => setInput("I need 50 office chairs, budget NPR 8000 each, delivery in Kathmandu")}
            className="text-sm text-blue-600 hover:underline block mb-1"
          >
            Office Furniture
          </button>
          <button
            onClick={() => setInput("I need 1000 disposable cups, budget NPR 5 per cup, delivery in Pokhara within 5 days")}
            className="text-sm text-blue-600 hover:underline block mb-1"
          >
            Disposable Items
          </button>
          <button
            onClick={() => setInput("I need 100 LED bulbs 15W, budget NPR 150 each, delivery in Lalitpur within 10 days")}
            className="text-sm text-blue-600 hover:underline block"
          >
            Electrical Supplies
          </button>
        </div>

        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-200">
          <h4 className="font-semibold text-sm mb-2 text-gray-900">AI Tips</h4>
          <ul className="text-xs text-gray-600 space-y-1">
            <li>• Be specific about quantities</li>
            <li>• Mention your budget per unit</li>
            <li>• Include delivery location</li>
            <li>• State your timeline/deadline</li>
          </ul>
        </div>

        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-200">
          <h4 className="font-semibold text-sm mb-2 text-gray-900">Supported Cities</h4>
          <p className="text-xs text-gray-600">
            Kathmandu, Pokhara, Lalitpur, Bhaktapur, Biratnagar, Birgunj, Dharan, and more
          </p>
        </div>
      </div>

      {/* RFQ Creation Modal */}
      {showRFQForm && currentExtractedData && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-gray-200 p-6 flex items-center justify-between">
              <h3 className="text-2xl font-bold text-gray-900">Create RFQ</h3>
              <button
                onClick={() => {
                  setShowRFQForm(false);
                  setCurrentExtractedData(null);
                }}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="h-6 w-6" />
              </button>
            </div>
            <RFQForm
              extractedData={currentExtractedData}
              onSubmit={handleSubmitRFQ}
              onCancel={() => {
                setShowRFQForm(false);
                setCurrentExtractedData(null);
              }}
              loading={creatingRFQ}
            />
          </div>
        </div>
      )}
    </div>
  );
}

// RFQ Form Component
function RFQForm({
  extractedData,
  onSubmit,
  onCancel,
  loading,
}: {
  extractedData: Record<string, any>;
  onSubmit: (data: any) => void;
  onCancel: () => void;
  loading: boolean;
}) {
  const [formData, setFormData] = useState({
    title: `${extractedData.product || 'Product'} Request`,
    description: `Request for ${extractedData.quantity || 1} ${extractedData.product || 'items'}`,
    quantity: extractedData.quantity || 1,
    budget: extractedData.budget || '',
    deliveryLocation: extractedData.deliveryLocation || '',
    timeline: extractedData.timeline || '',
    qualityRequirements: '',
    additionalNotes: '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="p-6 space-y-6">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">RFQ Title *</label>
        <input
          type="text"
          value={formData.title}
          onChange={(e) => setFormData({ ...formData, title: e.target.value })}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          required
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Description *</label>
        <textarea
          value={formData.description}
          onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          rows={3}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          required
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Quantity *</label>
          <input
            type="number"
            value={formData.quantity}
            onChange={(e) => setFormData({ ...formData, quantity: parseInt(e.target.value) || 1 })}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            min="1"
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Budget per Unit (NPR)</label>
          <input
            type="number"
            value={formData.budget}
            onChange={(e) => setFormData({ ...formData, budget: e.target.value })}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            min="0"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Delivery Location</label>
          <input
            type="text"
            value={formData.deliveryLocation}
            onChange={(e) => setFormData({ ...formData, deliveryLocation: e.target.value })}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="e.g., Kathmandu"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Timeline</label>
          <input
            type="text"
            value={formData.timeline}
            onChange={(e) => setFormData({ ...formData, timeline: e.target.value })}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="e.g., 10 days"
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Quality Requirements</label>
        <textarea
          value={formData.qualityRequirements}
          onChange={(e) => setFormData({ ...formData, qualityRequirements: e.target.value })}
          rows={2}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          placeholder="Specify any quality standards or requirements..."
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Additional Notes</label>
        <textarea
          value={formData.additionalNotes}
          onChange={(e) => setFormData({ ...formData, additionalNotes: e.target.value })}
          rows={2}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          placeholder="Any additional information for vendors..."
        />
      </div>

      <div className="flex gap-4 pt-4 border-t border-gray-200">
        <button
          type="button"
          onClick={onCancel}
          className="flex-1 px-6 py-3 bg-gray-100 text-gray-700 rounded-lg font-medium hover:bg-gray-200 transition-colors"
          disabled={loading}
        >
          Cancel
        </button>
        <button
          type="submit"
          className="flex-1 px-6 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
          disabled={loading}
        >
          {loading ? 'Creating...' : 'Create RFQ'}
        </button>
      </div>
    </form>
  );
}
