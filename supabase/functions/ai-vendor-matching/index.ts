/// <reference path="../deno.d.ts" />
import { createClient } from 'npm:@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Client-Info, Apikey',
};

interface VendorMatchScore {
  vendorId: string;
  businessName: string;
  matchScore: number;
  reasons: string[];
  trustScore: number;
  estimatedPrice: number;
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, {
      status: 200,
      headers: corsHeaders,
    });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    const { rfqId } = await req.json();

    if (!rfqId) {
      return new Response(
        JSON.stringify({ error: 'RFQ ID is required' }),
        {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    const { data: rfq, error: rfqError } = await supabase
      .from('rfqs')
      .select('*')
      .eq('id', rfqId)
      .maybeSingle();

    if (rfqError || !rfq) {
      return new Response(
        JSON.stringify({ error: 'RFQ not found' }),
        {
          status: 404,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    const { data: vendors, error: vendorsError } = await supabase
      .from('vendor_profiles')
      .select('*, profiles(business_name)')
      .eq('verification_status', 'verified')
      .eq('is_active', true);

    if (vendorsError || !vendors) {
      return new Response(
        JSON.stringify({ error: 'Failed to fetch vendors' }),
        {
          status: 500,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    const matches: VendorMatchScore[] = [];

    for (const vendor of vendors) {
      let score = 0;
      const reasons: string[] = [];

      if (vendor.trust_score >= 70) {
        score += 30;
        reasons.push('High trust score');
      } else if (vendor.trust_score >= 50) {
        score += 20;
        reasons.push('Good trust score');
      } else {
        score += 10;
        reasons.push('Average trust score');
      }

      if (vendor.total_orders > 50) {
        score += 20;
        reasons.push('Experienced vendor');
      } else if (vendor.total_orders > 10) {
        score += 10;
        reasons.push('Established vendor');
      }

      score += Math.min(vendor.total_orders * 0.5, 20);

      const estimatedPrice = rfq.budget_max || rfq.budget_min || 0;

      if (score >= 40) {
        matches.push({
          vendorId: vendor.id,
          businessName: vendor.profiles?.business_name || 'Unknown',
          matchScore: Math.min(score, 100),
          reasons,
          trustScore: vendor.trust_score,
          estimatedPrice,
        });
      }
    }

    matches.sort((a, b) => b.matchScore - a.matchScore);

    const topMatches = matches.slice(0, 10);

    await supabase
      .from('ai_interactions')
      .insert({
        interaction_type: 'vendor_matching',
        ai_response: {
          rfqId,
          matchCount: topMatches.length,
          topMatches,
        },
        confidence_score: topMatches.length > 0 ? topMatches[0].matchScore : 0,
      });

    return new Response(
      JSON.stringify({
        success: true,
        rfqId,
        matches: topMatches,
        totalVendorsAnalyzed: vendors.length,
      }),
      {
        headers: {
          ...corsHeaders,
          'Content-Type': 'application/json',
        },
      }
    );
  } catch (error) {
    console.error('Error in vendor matching:', error);
    return new Response(
      JSON.stringify({
        error: 'Internal server error',
        message: error instanceof Error ? error.message : 'Unknown error',
      }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
});