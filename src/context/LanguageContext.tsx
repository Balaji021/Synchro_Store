import { createContext, useContext, useState, useEffect, ReactNode } from 'react';

export type Language = 'en' | 'ta';

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
  isRTL: boolean;
}

const translations = {
  en: {
    // Navigation
    'nav.dashboard': 'Dashboard',
    'nav.products_inventory': 'Products & Inventory',
    'nav.vendors': 'Vendors',
    'nav.reports': 'Reports',
    'nav.bills': 'Bills',
    'nav.billing': 'Billing',
    'nav.inventory': 'Inventory',
    'nav.ai_tools': 'AI Tools',
    'nav.past_bills': 'Past Bills',
    
    // Login
    'login.welcome': 'Welcome to SynchroStore AI',
    'login.select_role': 'Select your role to continue',
    'login.admin': 'Admin',
    'login.vendor': 'Vendor',
    'login.sign_in_as': 'Sign In as',
    'login.mock_user': 'You will be logged in with a mock user',
    
    // Dashboard
    'dashboard.overview': 'Dashboard Overview',
    'dashboard.real_time_intelligence': 'Real-time business intelligence',
    'dashboard.live_data': 'Live Data',
    'dashboard.total_revenue': 'Total Revenue',
    'dashboard.all_time_revenue': 'All time revenue',
    'dashboard.todays_revenue': 'Today\'s Revenue',
    'dashboard.revenue_today': 'Revenue today',
    'dashboard.total_stock_delivered': 'Total Stock Delivered',
    'dashboard.total_items_sold': 'Total items sold',
    'dashboard.todays_stock_delivered': 'Today\'s Stock Delivered',
    'dashboard.items_sold_today': 'Items sold today',
    'dashboard.total_orders': 'Total Orders',
    'dashboard.today_orders': 'today',
    'dashboard.average_order_value': 'Average Order Value',
    'dashboard.per_order_average': 'Per order average',
    'dashboard.low_stock_alerts': 'Low Stock Alerts',
    'dashboard.items_need_restocking': 'Items need restocking',
    'dashboard.frequently_sold_products': 'Frequently Sold Products',
    'dashboard.low_stock_items': 'Low Stock Items',
    'dashboard.recent_orders': 'Recent Orders',
    'dashboard.all_items_well_stocked': 'All items are well stocked',
    'dashboard.failed_to_load': 'Failed to load dashboard data',
    
    // User Menu
    'user.profile': 'Profile',
    'user.logout': 'Log out',
    
    // Common
    'common.loading': 'Loading...',
    'common.error': 'Error',
    'common.cancel': 'Cancel',
    'common.save': 'Save',
    'common.edit': 'Edit',
    'common.delete': 'Delete',
    'common.search': 'Search',
    'common.filter': 'Filter',
    'common.export': 'Export',
    'common.refresh': 'Refresh',
    'common.premium_dashboard': 'Premium Dashboard',
    
    // Billing
    'billing.product_grid': 'Product Grid',
    'billing.add_to_cart': 'Add to Cart',
    'billing.out_of_stock': 'Out of Stock',
    'billing.in_stock': 'In Stock',
    'billing.price': 'Price',
    'billing.quantity': 'Quantity',
    'billing.total': 'Total',
    'billing.empty_cart': 'Your cart is empty',
    'billing.subtotal': 'Subtotal',
    'billing.tax': 'Tax',
    'billing.grand_total': 'Grand Total',
    'billing.checkout': 'Checkout',
    'billing.clear_cart': 'Clear Cart',
    'billing.remove_item': 'Remove Item',
    
    // Inventory
    'inventory.product_name': 'Product Name',
    'inventory.category': 'Category',
    'inventory.current_stock': 'Current Stock',
    'inventory.low_stock_threshold': 'Low Stock Threshold',
    'inventory.last_updated': 'Last Updated',
    'inventory.status': 'Status',
    'inventory.actions': 'Actions',
    'inventory.add_product': 'Add Product',
    'inventory.edit_product': 'Edit Product',
    'inventory.delete_product': 'Delete Product',
    'inventory.in_stock_status': 'In Stock',
    'inventory.low_stock_status': 'Low Stock',
    'inventory.out_of_stock_status': 'Out of Stock',
    
    // AI Tools
    'ai_tools.title': 'AI Tools',
    'ai_tools.smart_search': 'Smart Search',
    'ai_tools.inventory_prediction': 'Inventory Prediction',
    'ai_tools.sales_analytics': 'Sales Analytics',
    'ai_tools.customer_insights': 'Customer Insights',
    'ai_tools.description': 'Advanced AI-powered tools for your business',
    
    // Reports
    'reports.title': 'Reports',
    'reports.sales_report': 'Sales Report',
    'reports.inventory_report': 'Inventory Report',
    'reports.customer_report': 'Customer Report',
    'reports.financial_report': 'Financial Report',
    'reports.generate_report': 'Generate Report',
    'reports.export_pdf': 'Export PDF',
    'reports.export_excel': 'Export Excel',
    
    // Vendors
    'vendors.title': 'Vendors',
    'vendors.vendor_name': 'Vendor Name',
    'vendors.contact': 'Contact',
    'vendors.email': 'Email',
    'vendors.phone': 'Phone',
    'vendors.address': 'Address',
    'vendors.add_vendor': 'Add Vendor',
    'vendors.edit_vendor': 'Edit Vendor',
    'vendors.delete_vendor': 'Delete Vendor',
    
    // Bills
    'bills.title': 'Bills',
    'bills.bill_number': 'Bill Number',
    'bills.customer_name': 'Customer Name',
    'bills.date': 'Date',
    'bills.amount': 'Amount',
    'bills.status': 'Status',
    'bills.paid': 'Paid',
    'bills.unpaid': 'Unpaid',
    'bills.partial': 'Partial',
    'bills.view_details': 'View Details',
    'bills.print_bill': 'Print Bill',
  },
  ta: {
    // Navigation
    'nav.dashboard': 'டாஷ்போர்டு',
    'nav.products_inventory': 'தயாரிப்புகள் மற்றும் பங்குகள்',
    'nav.vendors': 'விற்பனையாளர்கள்',
    'nav.reports': 'அறிக்கைகள்',
    'nav.bills': 'பில்கள்',
    'nav.billing': 'பில்லிங்',
    'nav.inventory': 'பங்குகள்',
    'nav.ai_tools': 'AI கருவிகள்',
    'nav.past_bills': 'கடந்த பில்கள்',
    
    // Login
    'login.welcome': 'சின்க்ரோஸ்டோர் AI க்கு வரவேற்கிறோம்',
    'login.select_role': 'தொடர உங்கள் பாத்திரத்தை தேர்ந்தெடுக்கவும்',
    'login.admin': 'நிர்வாகி',
    'login.vendor': 'விற்பனையாளர்',
    'login.sign_in_as': 'ஆக உள்நுழையவும்',
    'login.mock_user': 'நீங்கள் ஒரு மாதிரி பயனருடன் உள்நுழைவீர்கள்',
    
    // Dashboard
    'dashboard.overview': 'டாஷ்போர்டு கண்ணோட்டம்',
    'dashboard.real_time_intelligence': 'நிகழ்நேர வணிக புத்திசாலித்தனம்',
    'dashboard.live_data': 'நேரடி தரவு',
    'dashboard.total_revenue': 'மொத்த வருமானம்',
    'dashboard.all_time_revenue': 'எல்லா நேரத்திற்கும் வருமானம்',
    'dashboard.todays_revenue': 'இன்றைய வருமானம்',
    'dashboard.revenue_today': 'இன்று வருமானம்',
    'dashboard.total_stock_delivered': 'மொத்த பங்கு விநியோகம்',
    'dashboard.total_items_sold': 'மொத்த பொருட்கள் விற்பனையானவை',
    'dashboard.todays_stock_delivered': 'இன்றைய பங்கு விநியோகம்',
    'dashboard.items_sold_today': 'இன்று விற்கப்பட்ட பொருட்கள்',
    'dashboard.total_orders': 'மொத்த ஆர்டர்கள்',
    'dashboard.today_orders': 'இன்று',
    'dashboard.average_order_value': 'சராசரி ஆர்டர் மதிப்பு',
    'dashboard.per_order_average': 'ஆர்டருக்கு சராசரி',
    'dashboard.low_stock_alerts': 'குறைந்த பங்கு எச்சரிக்கைகள்',
    'dashboard.items_need_restocking': 'மறுபங்கு தேவைப்படும் பொருட்கள்',
    'dashboard.frequently_sold_products': 'அடிக்கடி விற்கப்படும் தயாரிப்புகள்',
    'dashboard.low_stock_items': 'குறைந்த பங்கு பொருட்கள்',
    'dashboard.recent_orders': 'சமீபத்திய ஆர்டர்கள்',
    'dashboard.all_items_well_stocked': 'எல்லா பொருட்களும் நன்றாக பங்கு வைக்கப்பட்டுள்ளன',
    'dashboard.failed_to_load': 'டாஷ்போர்டு தரவை ஏற்றுவதில் தோல்வி',
    
    // User Menu
    'user.profile': 'சுயவிவரம்',
    'user.logout': 'வெளியேறு',
    
    // Common
    'common.loading': 'ஏற்றுகிறது...',
    'common.error': 'பிழை',
    'common.cancel': 'ரத்துசெய்',
    'common.save': 'சேமி',
    'common.edit': 'தொகு',
    'common.delete': 'நீக்கு',
    'common.search': 'தேடு',
    'common.filter': 'வடிகட்டு',
    'common.export': 'ஏற்றுமதி',
    'common.refresh': 'புதுப்பி',
    'common.premium_dashboard': 'பிரீமியம் டாஷ்போர்டு',
    
    // Billing
    'billing.product_grid': 'தயாரிப்பு கட்டம்',
    'billing.add_to_cart': 'கார்ட்டில் சேர்',
    'billing.out_of_stock': 'பங்கு இல்லை',
    'billing.in_stock': 'பங்கு உள்ளது',
    'billing.price': 'விலை',
    'billing.quantity': 'அளவு',
    'billing.total': 'மொத்தம்',
    'billing.empty_cart': 'உங்கள் கார்ட் காலியாக உள்ளது',
    'billing.subtotal': 'துணை மொத்தம்',
    'billing.tax': 'வரி',
    'billing.grand_total': 'மொத்த தொகை',
    'billing.checkout': 'செக்கவுட்',
    'billing.clear_cart': 'கார்டை நீக்கு',
    'billing.remove_item': 'பொருளை நீக்கு',
    
    // Inventory
    'inventory.product_name': 'தயாரிப்பு பெயர்',
    'inventory.category': 'வகை',
    'inventory.current_stock': 'தற்போதைய பங்கு',
    'inventory.low_stock_threshold': 'குறைந்த பங்கு வரம்பு',
    'inventory.last_updated': 'கடைசியாக புதுப்பிக்கப்பட்டது',
    'inventory.status': 'நிலை',
    'inventory.actions': 'செயல்கள்',
    'inventory.add_product': 'தயாரிப்பைச் சேர்',
    'inventory.edit_product': 'தயாரிப்பைத் தொகு',
    'inventory.delete_product': 'தயாரிப்பை நீக்கு',
    'inventory.in_stock_status': 'பங்கு உள்ளது',
    'inventory.low_stock_status': 'குறைந்த பங்கு',
    'inventory.out_of_stock_status': 'பங்கு இல்லை',
    
    // AI Tools
    'ai_tools.title': 'AI கருவிகள்',
    'ai_tools.smart_search': 'ஸ்மார்ட் தேடல்',
    'ai_tools.inventory_prediction': 'பங்கு கணிப்பு',
    'ai_tools.sales_analytics': 'விற்பனை பகுப்பாய்வு',
    'ai_tools.customer_insights': 'வாடிக்கையாளர் நுண்ணறிவு',
    'ai_tools.description': 'உங்கள் வணிகத்திற்கான மேம்படுத்தப்பட்ட AI-ஆற்றல் கருவிகள்',
    
    // Reports
    'reports.title': 'அறிக்கைகள்',
    'reports.sales_report': 'விற்பனை அறிக்கை',
    'reports.inventory_report': 'பங்கு அறிக்கை',
    'reports.customer_report': 'வாடிக்கையாளர் அறிக்கை',
    'reports.financial_report': 'நிதி அறிக்கை',
    'reports.generate_report': 'அறிக்கையை உருவாக்கு',
    'reports.export_pdf': 'PDF ஏற்றுமதி',
    'reports.export_excel': 'எக்செல் ஏற்றுமதி',
    
    // Vendors
    'vendors.title': 'விற்பனையாளர்கள்',
    'vendors.vendor_name': 'விற்பனையாளர் பெயர்',
    'vendors.contact': 'தொடர்பு',
    'vendors.email': 'மின்னஞ்சல்',
    'vendors.phone': 'தொலைபேசி',
    'vendors.address': 'முகவரி',
    'vendors.add_vendor': 'விற்பனையாளரைச் சேர்',
    'vendors.edit_vendor': 'விற்பனையாளரைத் தொகு',
    'vendors.delete_vendor': 'விற்பனையாளரை நீக்கு',
    
    // Bills
    'bills.title': 'பில்கள்',
    'bills.bill_number': 'பில் எண்',
    'bills.customer_name': 'வாடிக்கையாளர் பெயர்',
    'bills.date': 'தேதி',
    'bills.amount': 'தொகை',
    'bills.status': 'நிலை',
    'bills.paid': 'செலுத்தப்பட்டது',
    'bills.unpaid': 'செலுத்தப்படவில்லை',
    'bills.partial': 'பகுதி',
    'bills.view_details': 'விவரங்களைப் பார்',
    'bills.print_bill': 'பில்லை அச்சிடு',
  }
};

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState<Language>('en');

  // Load saved language preference
  useEffect(() => {
    const saved = localStorage.getItem('language') as Language;
    if (saved && ['en', 'ta'].includes(saved)) {
      setLanguage(saved);
    }
  }, []);

  // Save language preference
  useEffect(() => {
    localStorage.setItem('language', language);
  }, [language]);

  const t = (key: string): string => {
    return translations[language][key] || key;
  };

  const isRTL = language === 'ta';

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t, isRTL }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
}
