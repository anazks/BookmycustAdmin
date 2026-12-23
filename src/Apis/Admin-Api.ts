import axios from "../Axios/Axios";

export interface AdminStats {
  usersCount: number;
  shopOwnersCount: number;
  shopsCount: number;
  todayBookingsCount: number;
  todaysTransactionAmount: number;
  todaysTotalSalesValue: number;
  todaysPlatformFees: number;
}

export interface StatsResponse {
  success: boolean;
  message: string;
  stats: AdminStats;
}

export const fetchAllUsers = async (): Promise<any> => {
  try {
    const response = await axios.get("auth/getAllUser");
    console.log("response:", response);
    return response ?? [];
  } catch (error) {
    console.error("error in fetchAllUsers api", error);
    return [];
  }
};

export const fetchAllShopOwners = async (
  page: number = 1,
  limit: number = 10
): Promise<any> => {
  try {
    const response = await axios.get(`/auth/viewAllShopOwners?page=${page}&limit=${limit}`);
    console.log('Shop owners response:', response);
    return response;
  } catch (error) {
    console.error('Error fetching shop owners:', error);
    throw error;
  }
};

export const fetchAllShops = async (): Promise<any> => {
  try {
    const response = await axios.get('/shop/ViewAllShop');
    console.log("response", response);
    return response;
  } catch (error) {
    console.error("error in fetch shop", error);
    throw error;
  }
};

export const fetchAdminShops = async (): Promise<any> => {
  try {
    const response = await axios.get('/shop/admin/shops?limit=1000');
    console.log("admin shops response", response);
    return response;
  } catch (error) {
    console.error("error in fetch admin shops api", error);
    throw error;
  }
};

export const fetchAllPremiumShops = async (): Promise<any> => {
  try {
    const response = await axios.get('shop/getAllPremium');
    console.log('all premium shops:', response);
    return response;
  } catch (error) {
    console.error("error in fetch all premium shops", error);
    throw error;
  }
};

// FIXED: Added : number types to page and limit
export const fetchAllBooking = async (
  page: number,
  limit: number
): Promise<any> => {
  try {
    const response = await axios.get(`bookings`, {
      params: {
        page,
        limit,
      },
    });
    console.log("all bookings", response);
    return response;
  } catch (error) {
    console.error("error in fetch all booking api", error);
    throw error;
  }
};

// FIXED: Added : string type to userId
export const fetchShopOwner = async (userId: string): Promise<any> => {
  try {
    const shopOwner = await axios.get(`auth/shop-owner/${userId}`);
    return shopOwner;
  } catch (error) {
    console.error("error in fetch shop owner", error);
    throw error;
  }
};

// FIXED: Added : string type to userId
export const deleteShopOwner = async (userId: string): Promise<any> => {
  try {
    const response = await axios.delete(`auth/shop-owner/${userId}`);
    return response;
  } catch (error) {
    console.error("error in delete shop owner", error);
    throw error;
  }
};

export const updateShopOwner = async (
  userId: string,
  data: any
): Promise<any> => {
  try {
    const response = await axios.put(`auth/shop-owner/${userId}`, data);
    return response;
  } catch (error) {
    console.error("error in update shop owner", error);
    throw error;
  }
};

export const updateShop = async (
  shopId: string,
  data: any
): Promise<any> => {
  try {
    const shop = await axios.put(`shop/shop/${shopId}`, data);
    return shop;
  } catch (error) {
    console.error("error in updating shop api", error);
    throw error;
  }
};

export const deleteShop = async (shopId: string): Promise<any> => {
  try {
    const response = await axios.delete(`shop/deleteShop/${shopId}`);
    return response;
  } catch (error) {
    console.error("error in deleting shop", error);
    throw error;
  }
};

export const fetchShop = async (shopId: string): Promise<any> => {
  try {
    const shop = await axios.get(`shop/shop/${shopId}`);
    console.log("shop data:", shop);
    return shop;
  } catch (error) {
    console.error("error in fetch shop", error);
    throw error;
  }
};

export const fetchBookings = async (params: Record<string, any>): Promise<any> => {
  const response = await axios.get("/booking/bookings", { params });
  console.log("response:", response);
  return response;
};

export const fetchBookingById = async (bookingId: string): Promise<any> => {
  try {
    const response = await axios.get(`/booking/bookings/${bookingId}`);
    console.log("bookings", response);
    return response;
  } catch (error) {
    console.error("error in fetching booking", error);
    throw error;
  }
};

export const fetchShopBookings = async (
  shopId: string,
  params: Record<string, any> = {}
): Promise<any> => {
  try {
    const response = await axios.get(`/shop/bookings/${shopId}`, { params });
    console.log("shop booking response", response);
    return response;
  } catch (error) {
    console.error("Error fetching bookings by shopId:", error);
    throw error;
  }
};

export const fetchServiceByShop = async (shopId: string): Promise<any> => {
  try {
    const response = await axios.get(`/shop/service/${shopId}`);
    console.log("service", response);
    return response;
  } catch (error) {
    console.error("error in fetch service api", error);
    throw error;
  }
};

export const fetchBarbersByShop = async (shopId: string): Promise<any> => {
  try {
    const response = await axios.get(`/shop/barbers/${shopId}`);
    console.log("barbers", response);
    return response;
  } catch (error) {
    console.error("error in fetch barbers api", error);
    throw error;
  }
};

export const fetchStats = async (): Promise<StatsResponse> => {
  try {
    const response = await axios.get(`/shop/admin/stats`);
    console.log("stats", response);
    return response as unknown as StatsResponse;
  } catch (error) {
    console.error("error in fetch stats api", error);
    throw error;
  }
};

export const fetchAllBarber = async (page: number, limit?: number): Promise<any> => {
  try {
    const response = await axios.get(`/shop/ViewAllBarbers`, {
      params: { page, limit }
    });
    console.log("barbers", response);
    return response;
  } catch (error) {
    console.error("error in fetching barber api", error);
    throw error;
  }
};


export const adminRegistration = async (data: any): Promise<any> => {
  try {
    const response = await axios.post(`/auth/admin-registration`, {
      data
    });
    console.log("response", response);
    return response;
  } catch (error) {
    console.error("error in admin registration  api", error);
    throw error;
  }
};

export const adminLogin = async (data: any): Promise<any> => {
  try {
    const response = await axios.post(`/auth/admin-login`, data);
    console.log("response", response);
    return response;
  } catch (error) {
    console.error("error in admin login  api", error);
    throw error;
  }
};

export const fetchCustomization = async (screen: string = 'home'): Promise<any> => {
  try {
    const response = await axios.get(`/auth/customization?screen=${screen}`);
    console.log("fetchCustomization response", response);
    return response;
  } catch (error) {
    console.error("error in fetchCustomization api", error);
    throw error;
  }
};

export const updateCustomization = async (data: any): Promise<any> => {
  try {
    const response = await axios.post(`/auth/customization`, data, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    console.log("updateCustomization response", response);
    return response;
  } catch (error) {
    console.error("error in updateCustomization api", error);
    throw error;
  }
};

export const sendNotification = async (data: {
  title: string;
  body: string;
  audience: "ALL" | "ALL_USERS" | "ALL_SHOP_OWNERS" | "SPECIFIC";
  userIds?: string[];
}): Promise<any> => {
  try {
    const response = await axios.post(`/auth/send-notification`, data);
    console.log("sendNotification response:", response);
    return response.data || response;
  } catch (error) {
    console.error("error in sendNotification api", error);
    throw error;
  }
};

export const fetchTransactionLogs = async (
  page: number = 1,
  limit: number = 20
): Promise<any> => {
  try {
    const response = await axios.get(`/shop/admin/transaction-logs`, {
      params: { page, limit },
    });
    console.log("transaction logs:", response);
    return response;
  } catch (error) {
    console.error("error in fetchTransactionLogs api", error);
    throw error;
  }
};

export const addService = async (data: any): Promise<any> => {
  try {
    const response = await axios.post('/shop/addService', data);
    console.log('addService response:', response);
    return response;
  } catch (error) {
    console.error('error in addService api', error);
    throw error;
  }
};

export const addBarber = async (data: any): Promise<any> => {
  try {
    const response = await axios.post('/shop/addBarber', data);
    console.log('addBarber response:', response);
    return response;
  } catch (error) {
    console.error('error in addBarber api', error);
    throw error;
  }
};

export const verifyShop = async (shopId: string, status: boolean): Promise<any> => {
  try {
    const response = await axios.post('/shop/admin/verify-shop', { shopId, status });
    console.log("verifyShop response:", response);
    return response;
  } catch (error) {
    console.error("error in verifyShop api", error);
    throw error;
  }
};

export const updateBarber = async (id: string, data: any): Promise<any> => {
  try {
    const response = await axios.put(`/shop/updateBarber/${id}`, data);
    console.log("updateBarber response:", response);
    return response;
  } catch (error) {
    console.error("error in updateBarber api", error);
    throw error;
  }
};

export const deleteBarber = async (id: string, shopId: string): Promise<any> => {
  try {
    const response = await axios.delete(`/shop/deleteBarber/${id}/${shopId}`);
    console.log("deleteBarber response:", response);
    return response;
  } catch (error) {
    console.error("error in deleteBarber api", error);
    throw error;
  }
};

export const editService = async (id: string, data: any): Promise<any> => {
  try {
    const response = await axios.put(`/shop/editService/${id}`, data);
    console.log("editService response:", response);
    return response;
  } catch (error) {
    console.error("error in editService api", error);
    throw error;
  }
};

export const deleteService = async (id: string): Promise<any> => {
  try {
    const response = await axios.delete(`/shop/deleteService/${id}`);
    console.log("deleteService response:", response);
    return response;
  } catch (error) {
    console.error("error in deleteService api", error);
    throw error;
  }
};
// Full detail of one booking for the admin: status trail + where the money went
export const fetchAdminBookingDetail = async (bookingId: string) => {
  const response = await axios.get(`/booking/admin/bookings/${bookingId}`);
  return response as unknown as AdminBookingDetail;
};

export type AdminBookingDetail = {
  success: boolean;
  message?: string;
  booking: {
    _id: string;
    code: string;
    bookingStatus: 'pending' | 'confirmed' | 'completed' | 'cancelled';
    paymentStatus: string;
    paymentType: 'advance' | 'full' | 'cod' | null;
    source: 'app' | 'manual';
    createdAt: string;
    bookingDate: string;
    timeSlot?: { startingTime?: string; endingTime?: string };
    slotPassed: boolean;
    services: { name?: string; price?: number; duration?: number }[];
    totalDuration: number | null;
    cancelledBy: 'user' | 'shop' | 'system' | null;
    cancelledAt: string | null;
    cancelReason: string | null;
    completedAt: string | null;
    arrivalStatus: string;
    rescheduleCredit: { eligible?: boolean; amount?: number; used?: boolean; usedAt?: string } | null;
    rescheduledFrom: { _id: string; code: string; bookingStatus: string } | null;
    rescheduledTo: { _id: string; code: string; bookingStatus: string } | null;
    paymentId: string | null;
    razorpayOrderId: string | null;
  };
  customer: { id: string | null; name: string; mobile: string; email: string };
  shop: { id: string; name?: string; city?: string; address?: string; mobile?: string } | null;
  owner: { id: string; name: string; mobile?: string; email?: string } | null;
  barber: { id: string; name: string } | null;
  money: {
    totalPrice: number;
    paidOnline: number;
    platformFee: number;
    platformKeeps: number;
    bonus: number;
    serviceViaPlatform: number;
    shopOnlineShare: number;
    expectedShopShare: number;
    toCollectAtShop: number;
    collectedAtShop: number;
  };
  shopStatus: { state: 'direct' | 'none' | 'moved' | 'missing' | 'settled' | 'processing' | 'failed' | 'wallet'; title: string; detail: string };
  earning: { id: string; amount: number; serviceAmount: number; bonusAmount: number; status: string; createdAt: string } | null;
  withdrawal: { id: string; amount: number; status: string; utr: string | null; failureReason: string | null; createdAt: string; updatedAt: string } | null;
  timeline: { key: string; label: string; at: string | null; note?: string | null }[];
  paymentLogs: { _id: string; stage: string; status: string; amount?: number; razorpayOrderId?: string; razorpayPaymentId?: string; errorMessage?: string; createdAt: string }[];
};

// Today's overview for the admin dashboard (IST day)
export type TodayShopRow = {
  shopId: string | null;
  name: string;
  city: string;
  received: number;
  payments: number;
  bookingsMade: number;
  appointments: number;
  completed: number;
  walkIns: number;
  cancelled: number;
  value: number;
};
export type TodayOverview = {
  success: boolean;
  message?: string;
  date: string;
  razorpay: {
    received: number;
    payments: number;
    failed: number;
    advanceCount: number;
    fullCount: number;
    platformFees: number;
    platformKeeps: number;
    shopShare: number;
    hourly: { amount: number; count: number }[];
  };
  bookings: { madeToday: number; appointmentsToday: number; completedToday: number; walkInsToday: number; cancelledToday: number; appointmentsValue: number };
  payouts: { settledToday: number; settledTodayCount: number; pendingAmount: number; pendingCount: number };
  activeShops: number;
  shops: TodayShopRow[];
};

export const fetchTodayOverview = async () => {
  const response = await axios.get(`/shop/admin/today`);
  return response as unknown as TodayOverview;
};
