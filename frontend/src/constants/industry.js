export const INDUSTRY_DATA = {
  Healthcare: {
    departments: {
      'Clinical Operations': ['Emergency Care', 'ICU & Critical Care', 'Outpatient Services', 'Surgical Services', 'Radiology & Imaging'],
      'Administration': ['HR & Compliance', 'Finance & Revenue Cycle', 'IT & Infrastructure', 'Legal & Risk Management'],
      'Pharmacy': ['Formulary Management', 'Clinical Pharmacy', 'Specialty Pharmacy', 'Pharmacy Compliance'],
      'Patient Experience': ['Admissions & Registration', 'Care Coordination', 'Patient Relations', 'Discharge Planning'],
      'Research & Development': ['Clinical Trials', 'Medical Affairs', 'Regulatory Affairs'],
    },
  },
  FinTech: {
    departments: {
      'Risk & Compliance': ['AML/KYC', 'Credit Risk', 'Operational Risk', 'Regulatory Reporting'],
      'Engineering': ['Platform Engineering', 'Security Engineering', 'Data Engineering', 'Mobile Development'],
      'Operations': ['Customer Operations', 'Transaction Processing', 'Fraud Operations', 'Customer Onboarding'],
      'Product': ['Consumer Products', 'B2B Products', 'Payments', 'Lending'],
      'Finance': ['Treasury', 'Financial Reporting', 'Tax & Accounting', 'Investor Relations'],
    },
  },
  Retail: {
    departments: {
      'Supply Chain': ['Procurement', 'Inventory Management', 'Logistics & Distribution', 'Vendor Management'],
      'Store Operations': ['Visual Merchandising', 'Loss Prevention', 'Store Management', 'Customer Experience'],
      'E-Commerce': ['Digital Marketing', 'UX/CX', 'Order Fulfillment', 'Returns Management'],
      'Merchandising': ['Buying', 'Planning & Allocation', 'Category Management', 'Pricing Strategy'],
      'Finance': ['FP&A', 'Accounting', 'Treasury', 'Tax'],
    },
  },
  Manufacturing: {
    departments: {
      'Production': ['Process Engineering', 'Quality Control', 'Production Planning', 'Equipment Maintenance'],
      'Supply Chain': ['Raw Materials', 'Supplier Management', 'Logistics', 'Warehousing'],
      'Quality Assurance': ['Inspection', 'Compliance', 'Certification Management', 'Continuous Improvement'],
      'Engineering': ['Product Design', 'R&D', 'Industrial Engineering', 'Automation'],
      'Safety & Environment': ['EHS Compliance', 'Safety Training', 'Environmental Monitoring'],
    },
  },
  Logistics: {
    departments: {
      'Fleet Operations': ['Route Optimization', 'Driver Management', 'Vehicle Maintenance', 'Fuel Management'],
      'Warehouse': ['Receiving & Putaway', 'Pick & Pack', 'Shipping', 'Returns Processing'],
      'Last Mile': ['Delivery Operations', 'Customer Communication', 'Exception Management'],
      'Technology': ['TMS Integration', 'IoT & Tracking', 'Data Analytics', 'Customer Portal'],
      'Compliance': ['DOT Compliance', 'Customs & Brokerage', 'Insurance & Risk'],
    },
  },
  EdTech: {
    departments: {
      'Curriculum': ['Content Development', 'Assessment Design', 'Learning Design', 'Accessibility'],
      'Technology': ['Platform Engineering', 'Learning Management', 'Data & Analytics', 'Mobile'],
      'Student Success': ['Onboarding', 'Tutoring & Support', 'Progress Monitoring', 'Graduation Outcomes'],
      'Sales & Marketing': ['B2B Sales', 'B2C Marketing', 'Partnerships', 'Customer Success'],
      'Operations': ['Instructor Management', 'Quality Assurance', 'Compliance & Accreditation'],
    },
  },
  'HR & Talent': {
    departments: {
      'Talent Acquisition': ['Recruiting', 'Employer Branding', 'Sourcing', 'Onboarding'],
      'People Operations': ['HRIS', 'Payroll', 'Benefits Administration', 'Compliance'],
      'Learning & Development': ['Training Programs', 'Leadership Development', 'Compliance Training', 'LMS'],
      'Total Rewards': ['Compensation', 'Benefits Design', 'Equity & Recognition', 'Benchmarking'],
      'Employee Relations': ['Performance Management', 'Culture & Engagement', 'DEIB', 'Conflict Resolution'],
    },
  },
  Legal: {
    departments: {
      'Litigation': ['Discovery & eDiscovery', 'Case Management', 'Court Filings', 'Expert Witnesses'],
      'Corporate': ['M&A', 'Contracts', 'Governance', 'Entity Management'],
      'Compliance': ['Regulatory Monitoring', 'Policy Management', 'Training', 'Audits'],
      'Intellectual Property': ['Patent Management', 'Trademark', 'Licensing', 'IP Disputes'],
      'Operations': ['Legal Billing', 'Vendor Management', 'Knowledge Management', 'Matter Management'],
    },
  },
  'Real Estate': {
    departments: {
      'Property Management': ['Leasing', 'Maintenance', 'Tenant Relations', 'Facilities Management'],
      'Transactions': ['Acquisitions', 'Dispositions', 'Due Diligence', 'Closing Coordination'],
      'Asset Management': ['Portfolio Analysis', 'Capital Planning', 'Financial Reporting', 'Value Creation'],
      'Development': ['Entitlements', 'Construction Management', 'Project Finance', 'Leasing Strategy'],
      'Finance': ['Fund Accounting', 'Investor Reporting', 'Treasury', 'Tax & Structuring'],
    },
  },
  'SaaS/Tech': {
    departments: {
      'Engineering': ['Backend', 'Frontend', 'Platform & Infrastructure', 'Security', 'Data Engineering'],
      'Product': ['Product Management', 'UX Research', 'Design', 'Analytics'],
      'Customer Success': ['Onboarding', 'Account Management', 'Support', 'Renewal & Expansion'],
      'Sales': ['SDR/BDR', 'Account Executive', 'Sales Engineering', 'Partnerships & Alliances'],
      'Growth': ['Marketing', 'Demand Generation', 'SEO/Content', 'Product-Led Growth'],
    },
  },
};

export const INDUSTRIES = Object.keys(INDUSTRY_DATA);
