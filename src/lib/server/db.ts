const API_BASE = "http://192.168.3.250:2036/aics-sys/api/budget";
const OFFICE_API_BASE = "http://192.168.3.250:2036/aics-sys/api/office";

// ═══════════════════════════════════════════════════════════════
// Function: getBudgetYears
// Purpose: Fetch all budget year records from the API
// Returns: Array of budget year objects
// Endpoint: GET /budget
// ═══════════════════════════════════════════════════════════════
export async function getBudgetYears() {
	const response = await fetch(API_BASE);
	if (!response.ok) throw new Error(`Failed to fetch budget years: ${response.status}`);
	const result = await response.json();
	return result.data;
}

// ═══════════════════════════════════════════════════════════════
// Function: createBudgetYear
// Purpose: Create a new budget year record
// Params: { title: string, type: string, year: number }
// Returns: Created budget year object
// Endpoint: POST /budget
// ═══════════════════════════════════════════════════════════════
export async function createBudgetYear(data: { title: string; type: string; year: number }) {
	const response = await fetch(API_BASE, {
		method: "POST",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify(data)
	});
	if (!response.ok) throw new Error(`Failed to create budget year: ${response.status}`);
	const result = await response.json();
	return result.data;
}

// ═══════════════════════════════════════════════════════════════
// Function: deleteBudgetYear
// Purpose: Delete a budget year record by ID
// Params: id (string)
// Endpoint: DELETE /budget/{id}
// ═══════════════════════════════════════════════════════════════
export async function deleteBudgetYear(id: string) {
	const response = await fetch(`${API_BASE}/${id}`, {
		method: "DELETE"
	});
	if (!response.ok) throw new Error(`Failed to delete budget year: ${response.status}`);
	const result = await response.json();
	return result.data;
}

// ═══════════════════════════════════════════════════════════════
// Function: getOffices
// Purpose: Fetch all office records from the API
// Returns: Array of office objects
// Endpoint: GET /office
// ═══════════════════════════════════════════════════════════════
export async function getOffices() {
	const response = await fetch(OFFICE_API_BASE);
	if (!response.ok) throw new Error(`Failed to fetch offices: ${response.status}`);
	const result = await response.json();
	return result.data;
}

// ═══════════════════════════════════════════════════════════════
// Function: createOffice
// Purpose: Create a new office record
// Params: { name: string }
// Returns: Created office object
// Endpoint: POST /office
// ═══════════════════════════════════════════════════════════════
export async function createOffice(data: { name: string }) {
	const response = await fetch(OFFICE_API_BASE, {
		method: "POST",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify(data)
	});
	if (!response.ok) throw new Error(`Failed to create office: ${response.status}`);
	const result = await response.json();
	return result.data;
}
