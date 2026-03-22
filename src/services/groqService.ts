export interface VoiceCommandResult {
    productName: string | null;
    quantity: number | null;
    weight?: number | null;
    measurementType?: 'WEIGHT' | 'UNIT';
    error?: string;
    isInventoryCheckRequired: boolean;
}

export const parseVoiceCommand = async (
    transcript: string,
    availableProducts: string[]
): Promise<VoiceCommandResult> => {
    try {
        const productsList = availableProducts.join(', ');
        const apiKey = import.meta.env.VITE_GROQ_API_KEY;

        if (!apiKey) {
            console.error('GROQ_API_KEY is missing');
            return { productName: null, quantity: null, isInventoryCheckRequired: false, error: 'API Configuration Error' };
        }

        const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${apiKey}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                messages: [
                    {
                        role: 'system',
                        content: `You are a billing assistant. Extract the product name, quantity, and weight from the user's voice command.
          
          Available products: [${productsList}]
          
          Rules:
          1. Identify the product from the available products list. Fuzzy match if necessary.
          2. **IGNORE irrelevant chatter** (e.g., "please", "can you add", "i want", "check for", "make it"). Focus ONLY on the product and amount.
          3. Extract the quantity. If no quantity is specified, default to 1.
          4. Extract weight if specified (e.g., "500 grams", "1 kg"). Convert to GRAMS (e.g., 1kg -> 1000).
          5. If the product is NOT in the available list, return "error": "Item not found in inventory".
          6. Return ONLY a JSON object. Do not explain.
          
          Examples:
          "Add 3 avocados please" -> { "productName": "Avocado", "quantity": 3 }
          "I want 1 kg of Rice" -> { "productName": "Rice", "weight": 1000, "measurementType": "WEIGHT" }
          "Can you check for Apple and add 5 of them" -> { "productName": "Apple", "quantity": 5 }
          
          Format:
          {
            "productName": "Exact Product Name From List",
            "quantity": number,
            "weight": number | null, // in grams
            "measurementType": "WEIGHT" | "UNIT" // "WEIGHT" if weight specified, else "UNIT"
          }
          OR
          {
            "error": "Item not found in inventory"
          }`
                    },
                    {
                        role: 'user',
                        content: transcript
                    }
                ],
                model: 'llama-3.3-70b-versatile',
                temperature: 0,
                response_format: { type: 'json_object' }
            })
        });

        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            console.error('Groq API Error Response:', errorData);
            return {
                productName: null,
                quantity: null,
                isInventoryCheckRequired: false,
                error: errorData.error?.message || `API Error (${response.status})`
            };
        }

        const data = await response.json();
        const content = data.choices?.[0]?.message?.content;

        if (!content) {
            return { productName: null, quantity: null, isInventoryCheckRequired: false, error: 'Failed to parse command' };
        }

        try {
            const result = JSON.parse(content);
            if (result.error) {
                return {
                    productName: null,
                    quantity: null,
                    error: result.error,
                    isInventoryCheckRequired: true
                };
            }

            return {
                productName: result.productName,
                quantity: result.quantity || 1,
                weight: result.weight || null,
                measurementType: result.measurementType || 'UNIT',
                isInventoryCheckRequired: true
            };
        } catch (e) {
            console.error('Failed to parse Groq response JSON', e);
            return { productName: null, quantity: null, isInventoryCheckRequired: false, error: 'Invalid response format' };
        }
    } catch (error) {
        console.error('Groq API Error:', error);
        return {
            productName: null,
            quantity: null,
            isInventoryCheckRequired: false,
            error: (error instanceof Error ? error.message : 'Connection Error')
        };
    }
};
