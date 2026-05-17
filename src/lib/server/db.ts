const API_BASE = "http://localhost:2036/aics-sys/api/budget";
const OFFICE_API_BASE = "http://localhost:2036/aics-sys/api/office";
const AICS_DETAILS_API_BASE = "http://localhost:2036/aics-sys/api/budgetAicsDetails";
const OFFICE_DISTRIBUTION_API_BASE = "http://localhost:2036/aics-sys/api/officeDistribution";
const SUBSIDY_API_BASE = "http://localhost:2036/aics-sys/api/subsidy";
const CONSTITUENTS_API_BASE = "http://localhost:2036/aics-sys/api/constituents-data";
const BARANGAY_API_BASE = "http://localhost:2036/aics-sys/api/barangay";
const CLAIM_API_BASE = "http://localhost:2036/aics-sys/api/claim";
const USER_API_BASE = "http://localhost:2036/aics-sys/api/user";

// ═══════════════════════════════════════════════════════════════
// /budget — Budget Years
// ═══════════════════════════════════════════════════════════════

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
	export async function createBudgetYear(data: { title: string; type: string; year: number }, headers?: Record<string, string>) {
		const response = await fetch(API_BASE, {
			method: "POST",
			headers: { "Content-Type": "application/json", ...headers },
			body: JSON.stringify(data)
		});
		if (!response.ok) throw new Error(`Failed to create budget year: ${response.status}`);
		const result = await response.json();
		return result.data;
	}

	// ═══════════════════════════════════════════════════════════════
	// Function: updateBudgetYear
	// Purpose: Update a budget year record by ID
	// Params: id (string), data (partial object with updatable fields)
	// Returns: Updated budget year object
	// Endpoint: PUT /budget/{id}
	// ═══════════════════════════════════════════════════════════════
	export async function updateBudgetYear(id: string, data: { title?: string; type?: string; year?: number; status?: string }, headers?: Record<string, string>) {
		const response = await fetch(`${API_BASE}/${id}`, {
			method: "PUT",
			headers: { "Content-Type": "application/json", ...headers },
			body: JSON.stringify(data)
		});
		if (!response.ok) throw new Error(`Failed to update budget year: ${response.status}`);
		const result = await response.json();
		return result.data;
	}

// ═══════════════════════════════════════════════════════════════
// /budgetAicsDetails — AICS Budget Details
// ═══════════════════════════════════════════════════════════════

	// ═══════════════════════════════════════════════════════════════
	// Function: getAicsDetails
	// Purpose: Fetch all AICS detail records from the API
	// Returns: Array of AICS detail objects
	// Endpoint: GET /budgetAicsDetails
	// ═══════════════════════════════════════════════════════════════
	export async function getAicsDetails() {
		const response = await fetch(AICS_DETAILS_API_BASE);
		if (!response.ok) throw new Error(`Failed to fetch AICS details: ${response.status}`);
		const result = await response.json();
		return result.data;
	}

	// ═══════════════════════════════════════════════════════════════
	// Function: createAicsDetail
	// Purpose: Create a new AICS budget detail record
	// Params: { code: string, amount: number, description: string, budget_id: string }
	// Returns: Created AICS detail object
	// Endpoint: POST /budgetAicsDetails
	// ═══════════════════════════════════════════════════════════════
	export async function createAicsDetail(data: { code: string; amount: number; description: string; budget_id: string }) {
		const response = await fetch(AICS_DETAILS_API_BASE, {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify(data)
		});
		if (!response.ok) throw new Error(`Failed to create AICS detail: ${response.status}`);
		const result = await response.json();
		return result.data;
	}

// ═══════════════════════════════════════════════════════════════
// /office — Offices
// ═══════════════════════════════════════════════════════════════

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
	export async function createOffice(data: { name: string; financial?: boolean; burial?: boolean; medical?: boolean }) {
		const response = await fetch(OFFICE_API_BASE, {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify(data)
		});
		if (!response.ok) throw new Error(`Failed to create office: ${response.status}`);
		const result = await response.json();
		return result.data;
	}

	// ═══════════════════════════════════════════════════════════════
	// Function: deleteOffice
	// Purpose: Delete an office record by ID
	// Params: id (string)
	// Endpoint: DELETE /office/{id}
	// ═══════════════════════════════════════════════════════════════
	export async function deleteOffice(id: string) {
		const response = await fetch(`${OFFICE_API_BASE}/${id}`, {
			method: "DELETE"
		});
		if (!response.ok) throw new Error(`Failed to delete office: ${response.status}`);
		const result = await response.json();
		return result.data;
	}

// ═══════════════════════════════════════════════════════════════
// Clear all — Temporary bulk delete functions
// ═══════════════════════════════════════════════════════════════

	// ═══════════════════════════════════════════════════════════════
	// Function: clearBudgetYears
	// Purpose: Delete all budget year records via API
	// Endpoint: PUT each to set inactive status
	// ═══════════════════════════════════════════════════════════════
	export async function clearBudgetYears() {
		const items = await getBudgetYears();
		for (const item of items) {
			await updateBudgetYear(item._id, { status: "Inactive" });
		}
		return items.length;
	}

	// ═══════════════════════════════════════════════════════════════
	// Function: clearAicsDetails
	// Purpose: Delete all AICS detail records
	// Endpoint: GET + DELETE /budgetAicsDetails/{id} for each
	// ═══════════════════════════════════════════════════════════════
	export async function deleteAicsDetail(id: string) {
		const response = await fetch(`${AICS_DETAILS_API_BASE}/${id}`, {
			method: "DELETE"
		});
		if (!response.ok) throw new Error(`Failed to delete AICS detail: ${response.status}`);
		const result = await response.json();
		return result.data;
	}

	export async function clearAicsDetails() {
		const items = await getAicsDetails();
		for (const item of items) {
			await deleteAicsDetail(item._id);
		}
		return items.length;
	}

	// ═══════════════════════════════════════════════════════════════
	// Function: clearOffices
	// Purpose: Delete all office records
	// Endpoint: GET + DELETE /office/{id} for each
	// ═══════════════════════════════════════════════════════════════
	export async function clearOffices() {
		const items = await getOffices();
		for (const item of items) {
			await deleteOffice(item._id);
		}
		return items.length;
	}

// ═══════════════════════════════════════════════════════════════
// /officeDistribution — Office Allocations
// ═══════════════════════════════════════════════════════════════

	// ═══════════════════════════════════════════════════════════════
	// Function: getOfficeDistributions
	// Purpose: Fetch all office distribution records from the API
	// Returns: Array of office distribution objects
	// Endpoint: GET /officeDistribution
	// ═══════════════════════════════════════════════════════════════
	export async function getOfficeDistributions() {
		const response = await fetch(OFFICE_DISTRIBUTION_API_BASE);
		if (!response.ok) throw new Error(`Failed to fetch office distributions: ${response.status}`);
		const result = await response.json();
		return result.data;
	}

	// ═══════════════════════════════════════════════════════════════
	// Function: createOfficeDistribution
	// Purpose: Create a new office distribution record
	// Params: { budget_id: string, office_id: string, amount: number, description?: string }
	// Returns: Created distribution object
	// Endpoint: POST /officeDistribution
	// ═══════════════════════════════════════════════════════════════
	export async function createOfficeDistribution(data: { budget_id: string; office_id: string; amount: number; description?: string }) {
		const response = await fetch(OFFICE_DISTRIBUTION_API_BASE, {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify(data)
		});
		if (!response.ok) throw new Error(`Failed to create office distribution: ${response.status}`);
		const result = await response.json();
		return result.data;
	}

// ═══════════════════════════════════════════════════════════════
// /subsidy — Subsidy Assignments
// ═══════════════════════════════════════════════════════════════

	// ═══════════════════════════════════════════════════════════════
	// Function: getSubsidies
	// Purpose: Fetch all subsidy records from the API
	// Returns: Array of subsidy objects
	// Endpoint: GET /subsidy
	// ═══════════════════════════════════════════════════════════════
	export async function getSubsidies() {
		const response = await fetch(SUBSIDY_API_BASE);
		if (!response.ok) throw new Error(`Failed to fetch subsidies: ${response.status}`);
		const result = await response.json();
		return result.data;
	}

	// ═══════════════════════════════════════════════════════════════
	// Function: createSubsidy
	// Purpose: Create a new subsidy record
	// Params: { subsidyType: string, amount: number, officeId: string, budgetId: string }
	// Returns: Created subsidy object
	// Endpoint: POST /subsidy
	// ═══════════════════════════════════════════════════════════════
	export async function createSubsidy(data: { subsidyType: string; amount: number; officeId: string; budgetId: string }) {
		const response = await fetch(SUBSIDY_API_BASE, {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify(data)
		});
		if (!response.ok) throw new Error(`Failed to create subsidy: ${response.status}`);
		const result = await response.json();
		return result.data;
	}

	// ═══════════════════════════════════════════════════════════════
	// Function: deleteSubsidy
	// Purpose: Delete a subsidy record by ID
	// Params: id (string)
	// Endpoint: DELETE /subsidy/{id}
	// ═══════════════════════════════════════════════════════════════
	export async function deleteSubsidy(id: string) {
		const response = await fetch(`${SUBSIDY_API_BASE}/${id}`, {
			method: "DELETE"
		});
		if (!response.ok) throw new Error(`Failed to delete subsidy: ${response.status}`);
		const result = await response.json();
		return result.data;
	}

// ═══════════════════════════════════════════════════════════════
// /constituents-data — Constituents Registry
// ═══════════════════════════════════════════════════════════════

	// ═══════════════════════════════════════════════════════════════
	// Function: getConstituents
	// Purpose: Fetch all constituent records from the API
	// Returns: Array of constituent objects
	// Endpoint: GET /constituents-data
	// ═══════════════════════════════════════════════════════════════
	export async function getConstituents() {
		const response = await fetch(CONSTITUENTS_API_BASE);
		if (!response.ok) throw new Error(`Failed to fetch constituents: ${response.status}`);
		const result = await response.json();
		return result.data;
	}

	// ═══════════════════════════════════════════════════════════════
	// Function: getConstituent
	// Purpose: Fetch a single constituent by ID
	// Params: id (string)
	// Returns: Constituent object or null
	// Endpoint: GET /constituents-data/{id}
	// ═══════════════════════════════════════════════════════════════
	export async function getConstituent(id: string) {
		const response = await fetch(`${CONSTITUENTS_API_BASE}/${id}`);
		if (!response.ok) throw new Error(`Failed to fetch constituent: ${response.status}`);
		const result = await response.json();
		return result.data;
	}

	// ═══════════════════════════════════════════════════════════════
	// Function: createConstituent
	// Purpose: Create a new constituent record
	// Params: object matching Constituents_Data schema
	// Returns: Created constituent object
	// Endpoint: POST /constituents-data
	// ═══════════════════════════════════════════════════════════════
	export async function createConstituent(data: Record<string, unknown>) {
		const response = await fetch(CONSTITUENTS_API_BASE, {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify(data)
		});
		if (!response.ok) throw new Error(`Failed to create constituent: ${response.status}`);
		const result = await response.json();
		return result.data;
	}

	// ═══════════════════════════════════════════════════════════════
	// Function: updateConstituent
	// Purpose: Update an existing constituent record
	// Params: id (string), data (partial object)
	// Returns: Updated constituent object
	// Endpoint: PUT /constituents-data/{id}
	// ═══════════════════════════════════════════════════════════════
	export async function updateConstituent(id: string, data: Record<string, unknown>) {
		const response = await fetch(`${CONSTITUENTS_API_BASE}/${id}`, {
			method: "PUT",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify(data)
		});
		if (!response.ok) throw new Error(`Failed to update constituent: ${response.status}`);
		const result = await response.json();
		return result.data;
	}

	// ═══════════════════════════════════════════════════════════════
	// Function: deleteConstituent
	// Purpose: Delete a constituent record by ID
	// Params: id (string)
	// Endpoint: DELETE /constituents-data/{id}
	// ═══════════════════════════════════════════════════════════════
	export async function deleteConstituent(id: string) {
		const response = await fetch(`${CONSTITUENTS_API_BASE}/${id}`, {
			method: "DELETE"
		});
		if (!response.ok) throw new Error(`Failed to delete constituent: ${response.status}`);
		const result = await response.json();
		return result.data;
	}

// ═══════════════════════════════════════════════════════════════
// /barangay — Barangay Reference List
// ═══════════════════════════════════════════════════════════════

	// ═══════════════════════════════════════════════════════════════
	// Function: getBarangays
	// Purpose: Fetch all barangay records sorted by name
	// Returns: Array of barangay objects
	// Endpoint: GET /barangay
	// ═══════════════════════════════════════════════════════════════
	export async function getBarangays() {
		const response = await fetch(BARANGAY_API_BASE);
		if (!response.ok) throw new Error(`Failed to fetch barangays: ${response.status}`);
		const result = await response.json();
		return result.data;
	}

// ═══════════════════════════════════════════════════════════════
// /claim — Claims Registry
// ═══════════════════════════════════════════════════════════════

	// ═══════════════════════════════════════════════════════════════
	// Function: getClaims
	// Purpose: Fetch all claim records with populated refs
	// Returns: Array of claim objects
	// Endpoint: GET /claim
	// ═══════════════════════════════════════════════════════════════
	export async function getClaims() {
		const response = await fetch(CLAIM_API_BASE);
		if (!response.ok) throw new Error(`Failed to fetch claims: ${response.status}`);
		const result = await response.json();
		return result.data;
	}

	// ═══════════════════════════════════════════════════════════════
	// Function: createClaim
	// Purpose: Create a new claim record
	// Params: data (object matching Claim schema)
	// Returns: Created claim object
	// Endpoint: POST /claim
	// ═══════════════════════════════════════════════════════════════
	export async function createClaim(data: Record<string, unknown>) {
		const response = await fetch(CLAIM_API_BASE, {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify(data)
		});
		if (!response.ok) throw new Error(`Failed to create claim: ${response.status}`);
		const result = await response.json();
		return result.data;
	}

// ═══════════════════════════════════════════════════════════════
// /user — System Users
// ═══════════════════════════════════════════════════════════════

	// ═══════════════════════════════════════════════════════════════
	// Function: getUsers
	// Purpose: Fetch all system user records
	// Returns: Array of user objects (with populated office name)
	// Endpoint: GET /user
	// ═══════════════════════════════════════════════════════════════
	export async function getUsers() {
		const response = await fetch(USER_API_BASE);
		if (!response.ok) throw new Error(`Failed to fetch users: ${response.status}`);
		const result = await response.json();
		return result.data;
	}

	// ═══════════════════════════════════════════════════════════════
	// Function: createUser
	// Purpose: Create a new system user
	// Params: data (object matching User schema)
	// Returns: Created user object
	// Endpoint: POST /user
	// ═══════════════════════════════════════════════════════════════
	export async function createUser(data: { name: string; officeId: string; status: string; username: string; password: string }, headers?: Record<string, string>) {
		const response = await fetch(USER_API_BASE, {
			method: "POST",
			headers: { "Content-Type": "application/json", ...headers },
			body: JSON.stringify(data)
		});
		if (!response.ok) throw new Error(`Failed to create user: ${response.status}`);
		const result = await response.json();
		return result.data;
	}

// ═══════════════════════════════════════════════════════════════
// /audit — Audit Logs
// ═══════════════════════════════════════════════════════════════

	export async function getAuditLogs(params: { page?: number; limit?: number; userId?: string; action?: string; resource?: string } = {}) {
		const qs = new URLSearchParams();
		if (params.page) qs.set("page", String(params.page));
		if (params.limit) qs.set("limit", String(params.limit));
		if (params.userId) qs.set("userId", params.userId);
		if (params.action) qs.set("action", params.action);
		if (params.resource) qs.set("resource", params.resource);
		const response = await fetch("http://localhost:2036/aics-sys/api/audit?" + qs.toString());
		if (!response.ok) throw new Error(`Failed to fetch audit logs: ${response.status}`);
		return response.json();
	}
