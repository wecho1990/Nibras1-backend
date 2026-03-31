import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";
import { PrismaClient } from "../app/generated/prisma/client";
import { hashPassword } from "../lib/hash";

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

const categories = [
  { nameEn: "Architecture", nameAr: "الهندسة المعمارية", icon: "architecture" },
  { nameEn: "Business", nameAr: "الأعمال", icon: "business" },
  { nameEn: "Certification", nameAr: "الشهادات", icon: "certification" },
  { nameEn: "Classroom", nameAr: "الفصل الدراسي", icon: "classroom" },
  { nameEn: "College", nameAr: "الجامعة", icon: "college" },
  { nameEn: "Engineering", nameAr: "الهندسة", icon: "engineering" },
  { nameEn: "Islamic", nameAr: "الإسلامية", icon: "islamic" },
  { nameEn: "Languages", nameAr: "اللغات", icon: "languages" },
  { nameEn: "Law", nameAr: "القانون", icon: "law" },
  { nameEn: "Math", nameAr: "الرياضيات", icon: "math" },
  { nameEn: "Media", nameAr: "الإعلام", icon: "media" },
  { nameEn: "Medicine", nameAr: "الطب", icon: "medicine" },
  { nameEn: "Music", nameAr: "الموسيقى", icon: "music" },
  { nameEn: "Science", nameAr: "العلوم", icon: "science" },
  { nameEn: "Social Studies", nameAr: "الدراسات الاجتماعية", icon: "social_studies" },
  { nameEn: "Special Learning", nameAr: "التعليم الخاص", icon: "special_learning" },
];

// ─── Architecture subcategories ───────────────────────────────────────────────
const architectureSubcategories = [
  { nameEn: "KG 1 - KG 2", nameAr: "روضة 1 - روضة 2", groupEn: "Kindergarten", groupAr: "رياض الأطفال" },
  { nameEn: "Private School Grade 1-6", nameAr: "مدرسة خاصة الصف 1-6", groupEn: "Private School", groupAr: "المدرسة الخاصة" },
  { nameEn: "Private School Grade 7-12", nameAr: "مدرسة خاصة الصف 7-12", groupEn: "Private School", groupAr: "المدرسة الخاصة" },
  { nameEn: "Public School Grade 1-6", nameAr: "مدرسة حكومية الصف 1-6", groupEn: "Public School", groupAr: "المدرسة الحكومية" },
  { nameEn: "Public School Intermediate", nameAr: "مدرسة حكومية المتوسط", groupEn: "Public School", groupAr: "المدرسة الحكومية" },
  { nameEn: "Public School Secondary", nameAr: "مدرسة حكومية الثانوي", groupEn: "Public School", groupAr: "المدرسة الحكومية" },
  { nameEn: "Architectural Design", nameAr: "التصميم المعماري", groupEn: "Architecture", groupAr: "الهندسة المعمارية" },
  { nameEn: "Urban Planning", nameAr: "التخطيط العمراني", groupEn: "Architecture", groupAr: "الهندسة المعمارية" },
  { nameEn: "Interior Design", nameAr: "التصميم الداخلي", groupEn: "Architecture", groupAr: "الهندسة المعمارية" },
  { nameEn: "Landscape Architecture", nameAr: "هندسة المناظر الطبيعية", groupEn: "Architecture", groupAr: "الهندسة المعمارية" },
  { nameEn: "Building Construction", nameAr: "تشييد المباني", groupEn: "Architecture", groupAr: "الهندسة المعمارية" },
  { nameEn: "Physics For Building Design", nameAr: "الفيزياء لتصميم المباني", groupEn: "Architecture", groupAr: "الهندسة المعمارية" },
  { nameEn: "AutoCAD Basics", nameAr: "أوتوكاد أساسيات", groupEn: "AutoCAD", groupAr: "أوتوكاد" },
  { nameEn: "AutoCAD Advanced", nameAr: "أوتوكاد متقدم", groupEn: "AutoCAD", groupAr: "أوتوكاد" },
  { nameEn: "Autodesk Revit Basics", nameAr: "ريفيت أساسيات", groupEn: "Autodesk Revit", groupAr: "أوتوديسك ريفيت" },
  { nameEn: "Autodesk Revit Advanced", nameAr: "ريفيت متقدم", groupEn: "Autodesk Revit", groupAr: "أوتوديسك ريفيت" },
  { nameEn: "SketchUp Basics", nameAr: "سكتش أب أساسيات", groupEn: "SketchUp", groupAr: "سكتش أب" },
  { nameEn: "SketchUp Advanced", nameAr: "سكتش أب متقدم", groupEn: "SketchUp", groupAr: "سكتش أب" },
];

// ─── Business subcategories ───────────────────────────────────────────────────
const businessSubcategories = [
  { nameEn: "Private School Grade 9-12", nameAr: "مدرسة خاصة الصف 9-12", groupEn: "Private School", groupAr: "المدرسة الخاصة" },
  { nameEn: "Public School Secondary", nameAr: "مدرسة حكومية الثانوي", groupEn: "Public School", groupAr: "المدرسة الحكومية" },
  // Accounting
  { nameEn: "Accounting - Basics", nameAr: "محاسبة - أساسيات", groupEn: "Accounting", groupAr: "المحاسبة" },
  { nameEn: "Accounting - Intermediate", nameAr: "محاسبة - متوسط", groupEn: "Accounting", groupAr: "المحاسبة" },
  { nameEn: "Accounting - Advanced", nameAr: "محاسبة - متقدم", groupEn: "Accounting", groupAr: "المحاسبة" },
  { nameEn: "Financial Accounting - Basics", nameAr: "محاسبة مالية - أساسيات", groupEn: "Accounting", groupAr: "المحاسبة" },
  { nameEn: "Financial Accounting - Intermediate", nameAr: "محاسبة مالية - متوسط", groupEn: "Accounting", groupAr: "المحاسبة" },
  { nameEn: "Financial Accounting - Advanced", nameAr: "محاسبة مالية - متقدم", groupEn: "Accounting", groupAr: "المحاسبة" },
  { nameEn: "Cost Accounting - Basics", nameAr: "محاسبة التكاليف - أساسيات", groupEn: "Accounting", groupAr: "المحاسبة" },
  { nameEn: "Cost Accounting - Advanced", nameAr: "محاسبة التكاليف - متقدم", groupEn: "Accounting", groupAr: "المحاسبة" },
  { nameEn: "Auditing - Basics", nameAr: "تدقيق - أساسيات", groupEn: "Accounting", groupAr: "المحاسبة" },
  { nameEn: "Auditing - Advanced", nameAr: "تدقيق - متقدم", groupEn: "Accounting", groupAr: "المحاسبة" },
  { nameEn: "Managerial Accounting", nameAr: "محاسبة إدارية", groupEn: "Accounting", groupAr: "المحاسبة" },
  { nameEn: "Income Tax", nameAr: "ضريبة الدخل", groupEn: "Accounting", groupAr: "المحاسبة" },
  { nameEn: "Financial Statements Analysis", nameAr: "تحليل القوائم المالية", groupEn: "Accounting", groupAr: "المحاسبة" },
  { nameEn: "International Financial Reporting Standards (IFRS)", nameAr: "معايير التقارير المالية الدولية", groupEn: "Accounting", groupAr: "المحاسبة" },
  // Economics
  { nameEn: "Microeconomics Principles", nameAr: "مبادئ الاقتصاد الجزئي", groupEn: "Economics", groupAr: "الاقتصاد" },
  { nameEn: "Macroeconomics Principles", nameAr: "مبادئ الاقتصاد الكلي", groupEn: "Economics", groupAr: "الاقتصاد" },
  { nameEn: "Microeconomics - Intermediate", nameAr: "الاقتصاد الجزئي - متوسط", groupEn: "Economics", groupAr: "الاقتصاد" },
  { nameEn: "Macroeconomics - Intermediate", nameAr: "الاقتصاد الكلي - متوسط", groupEn: "Economics", groupAr: "الاقتصاد" },
  { nameEn: "Econometrics", nameAr: "القياس الاقتصادي", groupEn: "Economics", groupAr: "الاقتصاد" },
  { nameEn: "International Economics", nameAr: "الاقتصاد الدولي", groupEn: "Economics", groupAr: "الاقتصاد" },
  { nameEn: "Islamic Economics", nameAr: "الاقتصاد الإسلامي", groupEn: "Economics", groupAr: "الاقتصاد" },
  { nameEn: "Public Finance", nameAr: "المالية العامة", groupEn: "Economics", groupAr: "الاقتصاد" },
  // Finance
  { nameEn: "Finance - Basics", nameAr: "تمويل - أساسيات", groupEn: "Finance", groupAr: "المالية" },
  { nameEn: "Financial Management - Basics", nameAr: "الإدارة المالية - أساسيات", groupEn: "Finance", groupAr: "المالية" },
  { nameEn: "Financial Management - Advanced", nameAr: "الإدارة المالية - متقدم", groupEn: "Finance", groupAr: "المالية" },
  { nameEn: "Investment Management", nameAr: "إدارة الاستثمار", groupEn: "Finance", groupAr: "المالية" },
  { nameEn: "Corporate Finance", nameAr: "تمويل الشركات", groupEn: "Finance", groupAr: "المالية" },
  { nameEn: "Risk Management & Insurance", nameAr: "إدارة المخاطر والتأمين", groupEn: "Finance", groupAr: "المالية" },
  { nameEn: "Portfolio Management", nameAr: "إدارة المحافظ الاستثمارية", groupEn: "Finance", groupAr: "المالية" },
  { nameEn: "Research Methods In Business & Finance", nameAr: "مناهج البحث في الأعمال والمالية", groupEn: "Finance", groupAr: "المالية" },
  // Islamic Banking
  { nameEn: "Islamic Finance - Basics", nameAr: "التمويل الإسلامي - أساسيات", groupEn: "Islamic Banking", groupAr: "المصرفية الإسلامية" },
  { nameEn: "Islamic Finance - Intermediate", nameAr: "التمويل الإسلامي - متوسط", groupEn: "Islamic Banking", groupAr: "المصرفية الإسلامية" },
  { nameEn: "Islamic Finance - Advanced", nameAr: "التمويل الإسلامي - متقدم", groupEn: "Islamic Banking", groupAr: "المصرفية الإسلامية" },
  { nameEn: "Islamic Law Of Contracts", nameAr: "قانون العقود الإسلامي", groupEn: "Islamic Banking", groupAr: "المصرفية الإسلامية" },
  { nameEn: "Islamic Capital Markets", nameAr: "أسواق رأس المال الإسلامية", groupEn: "Islamic Banking", groupAr: "المصرفية الإسلامية" },
  { nameEn: "Fiqh Of Zakat & Waqf", nameAr: "فقه الزكاة والوقف", groupEn: "Islamic Banking", groupAr: "المصرفية الإسلامية" },
  // Management
  { nameEn: "Management Fundamentals", nameAr: "أساسيات الإدارة", groupEn: "Management", groupAr: "الإدارة" },
  { nameEn: "Strategic Management", nameAr: "الإدارة الاستراتيجية", groupEn: "Management", groupAr: "الإدارة" },
  { nameEn: "Human Resources Management", nameAr: "إدارة الموارد البشرية", groupEn: "Management", groupAr: "الإدارة" },
  { nameEn: "Project Management", nameAr: "إدارة المشاريع", groupEn: "Management", groupAr: "الإدارة" },
  { nameEn: "Organization Behavior", nameAr: "السلوك التنظيمي", groupEn: "Management", groupAr: "الإدارة" },
  { nameEn: "Production Management", nameAr: "إدارة الإنتاج", groupEn: "Management", groupAr: "الإدارة" },
  { nameEn: "International Business", nameAr: "الأعمال الدولية", groupEn: "Management", groupAr: "الإدارة" },
  // Marketing
  { nameEn: "Marketing Management", nameAr: "إدارة التسويق", groupEn: "Marketing", groupAr: "التسويق" },
  { nameEn: "Marketing - Basics", nameAr: "تسويق - أساسيات", groupEn: "Marketing", groupAr: "التسويق" },
  { nameEn: "International Marketing", nameAr: "التسويق الدولي", groupEn: "Marketing", groupAr: "التسويق" },
  { nameEn: "Marketing Research", nameAr: "بحوث التسويق", groupEn: "Marketing", groupAr: "التسويق" },
  { nameEn: "Digital Marketing", nameAr: "التسويق الرقمي", groupEn: "Marketing", groupAr: "التسويق" },
  // Logistics
  { nameEn: "Logistics Operations Management", nameAr: "إدارة العمليات اللوجستية", groupEn: "Logistics", groupAr: "اللوجستيات" },
  { nameEn: "Supply Chain Operations", nameAr: "عمليات سلسلة التوريد", groupEn: "Logistics", groupAr: "اللوجستيات" },
  { nameEn: "Freight & Warehouse Operations", nameAr: "عمليات الشحن والمستودعات", groupEn: "Logistics", groupAr: "اللوجستيات" },
  { nameEn: "International Transport Law", nameAr: "قانون النقل الدولي", groupEn: "Logistics", groupAr: "اللوجستيات" },
  // Business Research
  { nameEn: "Business Research Methods", nameAr: "مناهج البحث في الأعمال", groupEn: "Business & Research", groupAr: "الأعمال والبحث" },
  { nameEn: "Business Law / Corporate Law", nameAr: "قانون الأعمال / قانون الشركات", groupEn: "Business & Research", groupAr: "الأعمال والبحث" },
];

// ─── Certification subcategories ──────────────────────────────────────────────
const certificationSubcategories = [
  { nameEn: "IELTS", nameAr: "اختبار الآيلتس", groupEn: "Standardized Tests", groupAr: "الاختبارات المعيارية" },
  { nameEn: "SAT", nameAr: "اختبار السات", groupEn: "Standardized Tests", groupAr: "الاختبارات المعيارية" },
  { nameEn: "GMAT", nameAr: "اختبار الجيمات", groupEn: "Standardized Tests", groupAr: "الاختبارات المعيارية" },
  { nameEn: "ACT", nameAr: "اختبار الآكت", groupEn: "Standardized Tests", groupAr: "الاختبارات المعيارية" },
  { nameEn: "TOEFL", nameAr: "اختبار التوفل", groupEn: "Standardized Tests", groupAr: "الاختبارات المعيارية" },
  { nameEn: "GRE", nameAr: "اختبار الجي آر إي", groupEn: "Standardized Tests", groupAr: "الاختبارات المعيارية" },
  { nameEn: "ACCA", nameAr: "شهادة المحاسبة المعتمدة", groupEn: "Professional Certifications", groupAr: "الشهادات المهنية" },
  { nameEn: "CFA", nameAr: "محلل مالي معتمد", groupEn: "Professional Certifications", groupAr: "الشهادات المهنية" },
  { nameEn: "CPA", nameAr: "محاسب قانوني معتمد", groupEn: "Professional Certifications", groupAr: "الشهادات المهنية" },
  { nameEn: "CMA", nameAr: "محاسب إداري معتمد", groupEn: "Professional Certifications", groupAr: "الشهادات المهنية" },
  { nameEn: "PMP", nameAr: "مدير مشاريع محترف", groupEn: "Professional Certifications", groupAr: "الشهادات المهنية" },
  { nameEn: "AWS Certification", nameAr: "شهادة أمازون السحابية", groupEn: "Professional Certifications", groupAr: "الشهادات المهنية" },
  { nameEn: "Azure Certification", nameAr: "شهادة مايكروسوفت أزور", groupEn: "Professional Certifications", groupAr: "الشهادات المهنية" },
];

// ─── Classroom subcategories ──────────────────────────────────────────────────
const classroomSubcategories = [
  { nameEn: "نظام فصل - KG", nameAr: "نظام فصل - الروضة", groupEn: "نظام فصل", groupAr: "نظام فصل" },
  { nameEn: "نظام فصل - Grade 1-3", nameAr: "نظام فصل - الصف 1-3", groupEn: "نظام فصل", groupAr: "نظام فصل" },
  { nameEn: "نظام فصل - Grade 4-6", nameAr: "نظام فصل - الصف 4-6", groupEn: "نظام فصل", groupAr: "نظام فصل" },
  { nameEn: "نظام فصل - Intermediate", nameAr: "نظام فصل - المتوسط", groupEn: "نظام فصل", groupAr: "نظام فصل" },
  { nameEn: "نظام فصل - Secondary", nameAr: "نظام فصل - الثانوي", groupEn: "نظام فصل", groupAr: "نظام فصل" },
  { nameEn: "English - KG", nameAr: "إنجليزي - الروضة", groupEn: "English", groupAr: "الإنجليزية" },
  { nameEn: "English - Grade 1-6", nameAr: "إنجليزي - الصف 1-6", groupEn: "English", groupAr: "الإنجليزية" },
  { nameEn: "English - Intermediate", nameAr: "إنجليزي - المتوسط", groupEn: "English", groupAr: "الإنجليزية" },
  { nameEn: "English - Secondary", nameAr: "إنجليزي - الثانوي", groupEn: "English", groupAr: "الإنجليزية" },
];

// ─── College subcategories ────────────────────────────────────────────────────
const collegeSubcategories = [
  // IT / Programming
  { nameEn: "Database Management Systems (DBMS) - Basics", nameAr: "قواعد البيانات - أساسيات", groupEn: "Database", groupAr: "قواعد البيانات" },
  { nameEn: "Database Management Systems (DBMS) - Intermediate", nameAr: "قواعد البيانات - متوسط", groupEn: "Database", groupAr: "قواعد البيانات" },
  { nameEn: "Database Management Systems (DBMS) - Advanced", nameAr: "قواعد البيانات - متقدم", groupEn: "Database", groupAr: "قواعد البيانات" },
  { nameEn: "SQL", nameAr: "لغة الاستعلام الهيكلية", groupEn: "Database", groupAr: "قواعد البيانات" },
  { nameEn: "Data Mining", nameAr: "استخراج البيانات", groupEn: "Database", groupAr: "قواعد البيانات" },
  { nameEn: "C++ Programming", nameAr: "برمجة سي++", groupEn: "Programming", groupAr: "البرمجة" },
  { nameEn: "C# Programming", nameAr: "برمجة سي#", groupEn: "Programming", groupAr: "البرمجة" },
  { nameEn: "Java - Basics", nameAr: "جافا - أساسيات", groupEn: "Programming", groupAr: "البرمجة" },
  { nameEn: "Java - Intermediate", nameAr: "جافا - متوسط", groupEn: "Programming", groupAr: "البرمجة" },
  { nameEn: "Java - Advanced", nameAr: "جافا - متقدم", groupEn: "Programming", groupAr: "البرمجة" },
  { nameEn: "Python", nameAr: "بايثون", groupEn: "Programming", groupAr: "البرمجة" },
  { nameEn: "Python For AI", nameAr: "بايثون للذكاء الاصطناعي", groupEn: "Programming", groupAr: "البرمجة" },
  { nameEn: "HTML & CSS", nameAr: "HTML و CSS", groupEn: "Web Development", groupAr: "تطوير الويب" },
  { nameEn: "JavaScript", nameAr: "جافاسكريبت", groupEn: "Web Development", groupAr: "تطوير الويب" },
  { nameEn: "PHP", nameAr: "PHP", groupEn: "Web Development", groupAr: "تطوير الويب" },
  { nameEn: "Angular JS", nameAr: "أنجولار", groupEn: "Web Development", groupAr: "تطوير الويب" },
  { nameEn: "WordPress", nameAr: "ووردبريس", groupEn: "Web Development", groupAr: "تطوير الويب" },
  { nameEn: "Android Development", nameAr: "تطوير أندرويد", groupEn: "Mobile Development", groupAr: "تطوير التطبيقات" },
  { nameEn: "iOS (Swift)", nameAr: "تطوير آيفون (سويفت)", groupEn: "Mobile Development", groupAr: "تطوير التطبيقات" },
  { nameEn: "Cloud Computing - Basics", nameAr: "الحوسبة السحابية - أساسيات", groupEn: "Cloud & MIS", groupAr: "السحابة ونظم المعلومات" },
  { nameEn: "Cloud Computing - Advanced", nameAr: "الحوسبة السحابية - متقدم", groupEn: "Cloud & MIS", groupAr: "السحابة ونظم المعلومات" },
  { nameEn: "Introduction To MIS", nameAr: "مقدمة في نظم المعلومات الإدارية", groupEn: "Cloud & MIS", groupAr: "السحابة ونظم المعلومات" },
  { nameEn: "Operating Systems", nameAr: "أنظمة التشغيل", groupEn: "Cloud & MIS", groupAr: "السحابة ونظم المعلومات" },
  { nameEn: "Cybersecurity", nameAr: "الأمن السيبراني", groupEn: "Cloud & MIS", groupAr: "السحابة ونظم المعلومات" },
  { nameEn: "Artificial Intelligence", nameAr: "الذكاء الاصطناعي", groupEn: "AI & Machine Learning", groupAr: "الذكاء الاصطناعي" },
  { nameEn: "Machine Learning", nameAr: "تعلم الآلة", groupEn: "AI & Machine Learning", groupAr: "الذكاء الاصطناعي" },
  { nameEn: "Systems Analysis & Design", nameAr: "تحليل وتصميم الأنظمة", groupEn: "AI & Machine Learning", groupAr: "الذكاء الاصطناعي" },
];

// ─── Engineering subcategories ────────────────────────────────────────────────
const engineeringSubcategories = [
  { nameEn: "KG 1 - KG 2", nameAr: "روضة 1 - روضة 2", groupEn: "Kindergarten", groupAr: "رياض الأطفال" },
  { nameEn: "Private School Grade 1-6", nameAr: "مدرسة خاصة الصف 1-6", groupEn: "Private School", groupAr: "المدرسة الخاصة" },
  { nameEn: "Private School Grade 7-12", nameAr: "مدرسة خاصة الصف 7-12", groupEn: "Private School", groupAr: "المدرسة الخاصة" },
  { nameEn: "Public School Grade 1-6", nameAr: "مدرسة حكومية الصف 1-6", groupEn: "Public School", groupAr: "المدرسة الحكومية" },
  { nameEn: "Public School Intermediate", nameAr: "مدرسة حكومية المتوسط", groupEn: "Public School", groupAr: "المدرسة الحكومية" },
  { nameEn: "Public School Secondary", nameAr: "مدرسة حكومية الثانوي", groupEn: "Public School", groupAr: "المدرسة الحكومية" },
  { nameEn: "General Engineering", nameAr: "الهندسة العامة", groupEn: "Engineering", groupAr: "الهندسة" },
  { nameEn: "Engineering Economics", nameAr: "اقتصاديات الهندسة", groupEn: "Engineering", groupAr: "الهندسة" },
  { nameEn: "Engineering Mathematics", nameAr: "الرياضيات الهندسية", groupEn: "Engineering", groupAr: "الهندسة" },
  { nameEn: "Civil Engineering - Basics", nameAr: "هندسة مدنية - أساسيات", groupEn: "Civil Engineering", groupAr: "الهندسة المدنية" },
  { nameEn: "Structural Engineering", nameAr: "الهندسة الإنشائية", groupEn: "Civil Engineering", groupAr: "الهندسة المدنية" },
  { nameEn: "Fluid Mechanics", nameAr: "ميكانيكا الموائع", groupEn: "Civil Engineering", groupAr: "الهندسة المدنية" },
  { nameEn: "Chemical Engineering - Basics", nameAr: "هندسة كيميائية - أساسيات", groupEn: "Chemical Engineering", groupAr: "الهندسة الكيميائية" },
  { nameEn: "Thermodynamics", nameAr: "الديناميكا الحرارية", groupEn: "Chemical Engineering", groupAr: "الهندسة الكيميائية" },
  { nameEn: "Electrical Engineering - Basics", nameAr: "هندسة كهربائية - أساسيات", groupEn: "Electrical Engineering", groupAr: "الهندسة الكهربائية" },
  { nameEn: "Electric Circuits", nameAr: "الدوائر الكهربائية", groupEn: "Electrical Engineering", groupAr: "الهندسة الكهربائية" },
  { nameEn: "Electronics", nameAr: "الإلكترونيات", groupEn: "Electrical Engineering", groupAr: "الهندسة الكهربائية" },
  { nameEn: "Signals & Systems", nameAr: "الإشارات والأنظمة", groupEn: "Electrical Engineering", groupAr: "الهندسة الكهربائية" },
  { nameEn: "Mechanical Engineering - Basics", nameAr: "هندسة ميكانيكية - أساسيات", groupEn: "Mechanical Engineering", groupAr: "الهندسة الميكانيكية" },
  { nameEn: "Statics & Dynamics", nameAr: "الاستاتيكا والديناميكا", groupEn: "Mechanical Engineering", groupAr: "الهندسة الميكانيكية" },
  { nameEn: "SolidWorks Basics", nameAr: "سوليدووركس - أساسيات", groupEn: "SolidWorks", groupAr: "سوليدووركس" },
  { nameEn: "SolidWorks Advanced", nameAr: "سوليدووركس - متقدم", groupEn: "SolidWorks", groupAr: "سوليدووركس" },
];

// ─── Islamic subcategories ────────────────────────────────────────────────────
const islamicSubcategories = [
  { nameEn: "Islamic Studies - KG", nameAr: "دراسات إسلامية - الروضة", groupEn: "Kindergarten", groupAr: "رياض الأطفال" },
  { nameEn: "Islamic Studies - Private School Grade 1-6", nameAr: "دراسات إسلامية - مدرسة خاصة 1-6", groupEn: "Private School", groupAr: "المدرسة الخاصة" },
  { nameEn: "Islamic Studies - Private School Grade 7-12", nameAr: "دراسات إسلامية - مدرسة خاصة 7-12", groupEn: "Private School", groupAr: "المدرسة الخاصة" },
  { nameEn: "Islamic Studies - Public School Grade 1-6", nameAr: "دراسات إسلامية - مدرسة حكومية 1-6", groupEn: "Public School", groupAr: "المدرسة الحكومية" },
  { nameEn: "Islamic Studies - Public School Intermediate", nameAr: "دراسات إسلامية - مدرسة حكومية متوسط", groupEn: "Public School", groupAr: "المدرسة الحكومية" },
  { nameEn: "Islamic Studies - Public School Secondary", nameAr: "دراسات إسلامية - مدرسة حكومية ثانوي", groupEn: "Public School", groupAr: "المدرسة الحكومية" },
  { nameEn: "Quran", nameAr: "القرآن الكريم", groupEn: "University", groupAr: "الجامعة" },
  { nameEn: "Tajweed", nameAr: "تجويد القرآن", groupEn: "University", groupAr: "الجامعة" },
  { nameEn: "Hadith", nameAr: "الحديث النبوي", groupEn: "University", groupAr: "الجامعة" },
  { nameEn: "Islamic Jurisprudence (Fiqh)", nameAr: "الفقه الإسلامي", groupEn: "University", groupAr: "الجامعة" },
  { nameEn: "Islamic History", nameAr: "التاريخ الإسلامي", groupEn: "University", groupAr: "الجامعة" },
  { nameEn: "Islamic Creed (Aqeedah)", nameAr: "العقيدة الإسلامية", groupEn: "University", groupAr: "الجامعة" },
  { nameEn: "Islamic Ethics", nameAr: "الأخلاق الإسلامية", groupEn: "University", groupAr: "الجامعة" },
  { nameEn: "Islamic Commercial Jurisprudence - Basics", nameAr: "الفقه التجاري الإسلامي - أساسيات", groupEn: "University", groupAr: "الجامعة" },
  { nameEn: "Islamic Commercial Jurisprudence - Advanced", nameAr: "الفقه التجاري الإسلامي - متقدم", groupEn: "University", groupAr: "الجامعة" },
  { nameEn: "Islamic Banking & Finance - Basics", nameAr: "المصرفية والتمويل الإسلامي - أساسيات", groupEn: "University", groupAr: "الجامعة" },
  { nameEn: "Shari'a Intents (Maqasid)", nameAr: "مقاصد الشريعة الإسلامية", groupEn: "University", groupAr: "الجامعة" },
];

// ─── Languages subcategories ──────────────────────────────────────────────────
const languagesSubcategories = [
  { nameEn: "Languages - KG 1 - KG 2", nameAr: "لغات - روضة 1 - روضة 2", groupEn: "Kindergarten", groupAr: "رياض الأطفال" },
  { nameEn: "Languages - Private School Grade 1-6", nameAr: "لغات - مدرسة خاصة 1-6", groupEn: "Private School", groupAr: "المدرسة الخاصة" },
  { nameEn: "Languages - Private School Grade 7-12", nameAr: "لغات - مدرسة خاصة 7-12", groupEn: "Private School", groupAr: "المدرسة الخاصة" },
  { nameEn: "Languages - Public School Grade 1-6", nameAr: "لغات - مدرسة حكومية 1-6", groupEn: "Public School", groupAr: "المدرسة الحكومية" },
  { nameEn: "Languages - Public School Intermediate", nameAr: "لغات - مدرسة حكومية متوسط", groupEn: "Public School", groupAr: "المدرسة الحكومية" },
  { nameEn: "Languages - Public School Secondary", nameAr: "لغات - مدرسة حكومية ثانوي", groupEn: "Public School", groupAr: "المدرسة الحكومية" },
  // English
  { nameEn: "English Grammar", nameAr: "قواعد اللغة الإنجليزية", groupEn: "English", groupAr: "الإنجليزية" },
  { nameEn: "English Writing", nameAr: "الكتابة بالإنجليزية", groupEn: "English", groupAr: "الإنجليزية" },
  { nameEn: "English Speaking", nameAr: "المحادثة الإنجليزية", groupEn: "English", groupAr: "الإنجليزية" },
  { nameEn: "English Literature", nameAr: "الأدب الإنجليزي", groupEn: "English", groupAr: "الإنجليزية" },
  { nameEn: "English For Business", nameAr: "الإنجليزية للأعمال", groupEn: "English", groupAr: "الإنجليزية" },
  { nameEn: "English For Medical Studies", nameAr: "الإنجليزية للدراسات الطبية", groupEn: "English", groupAr: "الإنجليزية" },
  { nameEn: "Legal English", nameAr: "الإنجليزية القانونية", groupEn: "English", groupAr: "الإنجليزية" },
  { nameEn: "Personal Statement Writing", nameAr: "كتابة بيان الغرض", groupEn: "English", groupAr: "الإنجليزية" },
  { nameEn: "Public Speaking", nameAr: "الخطابة العامة", groupEn: "English", groupAr: "الإنجليزية" },
  // Arabic
  { nameEn: "Arabic For Non-Native Speakers", nameAr: "العربية لغير الناطقين بها", groupEn: "Arabic", groupAr: "اللغة العربية" },
  { nameEn: "Arabic Grammar (Nahw)", nameAr: "النحو العربي", groupEn: "Arabic", groupAr: "اللغة العربية" },
  { nameEn: "Arabic Morphology (Sarf)", nameAr: "الصرف العربي", groupEn: "Arabic", groupAr: "اللغة العربية" },
  { nameEn: "Arabic Literature", nameAr: "الأدب العربي", groupEn: "Arabic", groupAr: "اللغة العربية" },
  { nameEn: "Arabic Rhetoric (Balagha)", nameAr: "البلاغة العربية", groupEn: "Arabic", groupAr: "اللغة العربية" },
  { nameEn: "Linguistic Analysis of Quranic Text", nameAr: "التحليل اللغوي للنص القرآني", groupEn: "Arabic", groupAr: "اللغة العربية" },
  // French
  { nameEn: "French Speaking", nameAr: "المحادثة الفرنسية", groupEn: "French", groupAr: "الفرنسية" },
  { nameEn: "French Reading & Writing", nameAr: "القراءة والكتابة بالفرنسية", groupEn: "French", groupAr: "الفرنسية" },
  { nameEn: "French Grammar", nameAr: "قواعد اللغة الفرنسية", groupEn: "French", groupAr: "الفرنسية" },
  // Translation
  { nameEn: "Arabic to English Translation", nameAr: "ترجمة عربي-إنجليزي", groupEn: "Translation", groupAr: "الترجمة" },
  { nameEn: "English to Arabic Translation", nameAr: "ترجمة إنجليزي-عربي", groupEn: "Translation", groupAr: "الترجمة" },
  // Standardized Tests
  { nameEn: "IELTS Preparation", nameAr: "تحضير اختبار الآيلتس", groupEn: "Standardized Tests", groupAr: "الاختبارات المعيارية" },
  { nameEn: "SAT English Preparation", nameAr: "تحضير اختبار السات - إنجليزي", groupEn: "Standardized Tests", groupAr: "الاختبارات المعيارية" },
];

// ─── Law subcategories ────────────────────────────────────────────────────────
const lawSubcategories = [
  { nameEn: "Introduction To Law", nameAr: "مقدمة في القانون", groupEn: "University", groupAr: "الجامعة" },
  { nameEn: "Principles Of Law", nameAr: "مبادئ القانون", groupEn: "University", groupAr: "الجامعة" },
  { nameEn: "Constitutional Law", nameAr: "القانون الدستوري", groupEn: "University", groupAr: "الجامعة" },
  { nameEn: "Administrative Law", nameAr: "القانون الإداري", groupEn: "University", groupAr: "الجامعة" },
  { nameEn: "Civil Law", nameAr: "القانون المدني", groupEn: "University", groupAr: "الجامعة" },
  { nameEn: "Criminal Law", nameAr: "القانون الجنائي", groupEn: "University", groupAr: "الجامعة" },
  { nameEn: "Commercial Law", nameAr: "القانون التجاري", groupEn: "University", groupAr: "الجامعة" },
  { nameEn: "Business Law / Corporate Law", nameAr: "قانون الأعمال / الشركات", groupEn: "University", groupAr: "الجامعة" },
  { nameEn: "Labour Law", nameAr: "قانون العمل", groupEn: "University", groupAr: "الجامعة" },
  { nameEn: "Property Law", nameAr: "قانون الملكية", groupEn: "University", groupAr: "الجامعة" },
  { nameEn: "Maritime Law", nameAr: "القانون البحري", groupEn: "University", groupAr: "الجامعة" },
  { nameEn: "Banking Law", nameAr: "القانون المصرفي", groupEn: "University", groupAr: "الجامعة" },
  { nameEn: "Public International Law", nameAr: "القانون الدولي العام", groupEn: "University", groupAr: "الجامعة" },
  { nameEn: "Private International Law", nameAr: "القانون الدولي الخاص", groupEn: "University", groupAr: "الجامعة" },
  { nameEn: "Human Rights Law", nameAr: "قانون حقوق الإنسان", groupEn: "University", groupAr: "الجامعة" },
  { nameEn: "Arbitration & Dispute Resolution", nameAr: "التحكيم وحل النزاعات", groupEn: "University", groupAr: "الجامعة" },
  { nameEn: "Intellectual Property Law", nameAr: "قانون الملكية الفكرية", groupEn: "University", groupAr: "الجامعة" },
  { nameEn: "Islamic Law", nameAr: "الشريعة الإسلامية", groupEn: "University", groupAr: "الجامعة" },
  { nameEn: "Environmental Law", nameAr: "قانون البيئة", groupEn: "University", groupAr: "الجامعة" },
  { nameEn: "Tax Law", nameAr: "قانون الضرائب", groupEn: "University", groupAr: "الجامعة" },
  { nameEn: "Civil & Criminal Procedures", nameAr: "الإجراءات المدنية والجنائية", groupEn: "University", groupAr: "الجامعة" },
];

// ─── Math subcategories ───────────────────────────────────────────────────────
const mathSubcategories = [
  { nameEn: "KG 1 - KG 2", nameAr: "روضة 1 - روضة 2", groupEn: "Kindergarten", groupAr: "رياض الأطفال" },
  { nameEn: "Private School Grade 1-3", nameAr: "مدرسة خاصة الصف 1-3", groupEn: "Private School", groupAr: "المدرسة الخاصة" },
  { nameEn: "Private School Grade 4-6", nameAr: "مدرسة خاصة الصف 4-6", groupEn: "Private School", groupAr: "المدرسة الخاصة" },
  { nameEn: "Private School Grade 7-8", nameAr: "مدرسة خاصة الصف 7-8", groupEn: "Private School", groupAr: "المدرسة الخاصة" },
  { nameEn: "Private School Grade 9-12", nameAr: "مدرسة خاصة الصف 9-12", groupEn: "Private School", groupAr: "المدرسة الخاصة" },
  { nameEn: "Public School Grade 1-3", nameAr: "مدرسة حكومية الصف 1-3", groupEn: "Public School", groupAr: "المدرسة الحكومية" },
  { nameEn: "Public School Grade 4-6", nameAr: "مدرسة حكومية الصف 4-6", groupEn: "Public School", groupAr: "المدرسة الحكومية" },
  { nameEn: "Public School Intermediate", nameAr: "مدرسة حكومية المتوسط", groupEn: "Public School", groupAr: "المدرسة الحكومية" },
  { nameEn: "Public School Secondary", nameAr: "مدرسة حكومية الثانوي", groupEn: "Public School", groupAr: "المدرسة الحكومية" },
  // University Math
  { nameEn: "Algebra", nameAr: "الجبر", groupEn: "University Math", groupAr: "رياضيات الجامعة" },
  { nameEn: "Linear Algebra", nameAr: "الجبر الخطي", groupEn: "University Math", groupAr: "رياضيات الجامعة" },
  { nameEn: "Linear Algebra & Complex Variables", nameAr: "الجبر الخطي والمتغيرات المركبة", groupEn: "University Math", groupAr: "رياضيات الجامعة" },
  { nameEn: "Calculus 1", nameAr: "حساب التفاضل والتكامل 1", groupEn: "University Math", groupAr: "رياضيات الجامعة" },
  { nameEn: "Calculus 2", nameAr: "حساب التفاضل والتكامل 2", groupEn: "University Math", groupAr: "رياضيات الجامعة" },
  { nameEn: "Calculus 3", nameAr: "حساب التفاضل والتكامل 3", groupEn: "University Math", groupAr: "رياضيات الجامعة" },
  { nameEn: "Multivariate Calculus", nameAr: "حساب التفاضل المتعدد المتغيرات", groupEn: "University Math", groupAr: "رياضيات الجامعة" },
  { nameEn: "Differential Equations", nameAr: "المعادلات التفاضلية", groupEn: "University Math", groupAr: "رياضيات الجامعة" },
  { nameEn: "Discrete Mathematics", nameAr: "الرياضيات المتقطعة", groupEn: "University Math", groupAr: "رياضيات الجامعة" },
  { nameEn: "Numerical Analysis", nameAr: "التحليل العددي", groupEn: "University Math", groupAr: "رياضيات الجامعة" },
  { nameEn: "Math For Engineers", nameAr: "رياضيات للمهندسين", groupEn: "University Math", groupAr: "رياضيات الجامعة" },
  { nameEn: "Math For Business - Basics", nameAr: "رياضيات الأعمال - أساسيات", groupEn: "University Math", groupAr: "رياضيات الجامعة" },
  { nameEn: "Math For Business - Advanced", nameAr: "رياضيات الأعمال - متقدم", groupEn: "University Math", groupAr: "رياضيات الجامعة" },
  { nameEn: "Geometry", nameAr: "الهندسة", groupEn: "University Math", groupAr: "رياضيات الجامعة" },
  { nameEn: "Number Theory", nameAr: "نظرية الأعداد", groupEn: "University Math", groupAr: "رياضيات الجامعة" },
  { nameEn: "Abstract Algebra", nameAr: "الجبر المجرد", groupEn: "University Math", groupAr: "رياضيات الجامعة" },
  // Statistics
  { nameEn: "Introduction To Statistics", nameAr: "مقدمة في الإحصاء", groupEn: "Statistics", groupAr: "الإحصاء" },
  { nameEn: "Business Statistics (QM) - Basics", nameAr: "إحصاء الأعمال - أساسيات", groupEn: "Statistics", groupAr: "الإحصاء" },
  { nameEn: "Business Statistics (QM) - Advanced", nameAr: "إحصاء الأعمال - متقدم", groupEn: "Statistics", groupAr: "الإحصاء" },
  { nameEn: "Probability - Basics", nameAr: "الاحتمالات - أساسيات", groupEn: "Statistics", groupAr: "الإحصاء" },
  { nameEn: "Probability - Advanced", nameAr: "الاحتمالات - متقدم", groupEn: "Statistics", groupAr: "الإحصاء" },
  { nameEn: "Biostatistics", nameAr: "الإحصاء الحيوي", groupEn: "Statistics", groupAr: "الإحصاء" },
  { nameEn: "Regression Analysis", nameAr: "تحليل الانحدار", groupEn: "Statistics", groupAr: "الإحصاء" },
  { nameEn: "Time Series Analysis", nameAr: "تحليل السلاسل الزمنية", groupEn: "Statistics", groupAr: "الإحصاء" },
  { nameEn: "SPSS Program", nameAr: "برنامج SPSS", groupEn: "Statistics", groupAr: "الإحصاء" },
  { nameEn: "Stata Program", nameAr: "برنامج Stata", groupEn: "Statistics", groupAr: "الإحصاء" },
  { nameEn: "Linear Programming", nameAr: "البرمجة الخطية", groupEn: "Statistics", groupAr: "الإحصاء" },
];

// ─── Media subcategories ──────────────────────────────────────────────────────
const mediaSubcategories = [
  { nameEn: "Media - KG 1 - KG 2", nameAr: "إعلام - روضة 1 - روضة 2", groupEn: "Kindergarten", groupAr: "رياض الأطفال" },
  { nameEn: "Media - Private School Grade 1-12", nameAr: "إعلام - مدرسة خاصة 1-12", groupEn: "Private School", groupAr: "المدرسة الخاصة" },
  { nameEn: "Media - Public School Grade 1-6", nameAr: "إعلام - مدرسة حكومية 1-6", groupEn: "Public School", groupAr: "المدرسة الحكومية" },
  { nameEn: "Media - Public School Intermediate", nameAr: "إعلام - مدرسة حكومية متوسط", groupEn: "Public School", groupAr: "المدرسة الحكومية" },
  { nameEn: "Media - Public School Secondary", nameAr: "إعلام - مدرسة حكومية ثانوي", groupEn: "Public School", groupAr: "المدرسة الحكومية" },
  { nameEn: "Adobe Premiere Pro - Basics", nameAr: "بريمير برو - أساسيات", groupEn: "Adobe Premiere Pro", groupAr: "أدوبي بريمير برو" },
  { nameEn: "Adobe Premiere Pro - Advanced", nameAr: "بريمير برو - متقدم", groupEn: "Adobe Premiere Pro", groupAr: "أدوبي بريمير برو" },
  { nameEn: "Adobe Photoshop - Basics", nameAr: "فوتوشوب - أساسيات", groupEn: "Adobe Photoshop", groupAr: "أدوبي فوتوشوب" },
  { nameEn: "Adobe Photoshop - Advanced", nameAr: "فوتوشوب - متقدم", groupEn: "Adobe Photoshop", groupAr: "أدوبي فوتوشوب" },
  { nameEn: "Adobe After Effects - Basics", nameAr: "أفتر إفيكتس - أساسيات", groupEn: "Adobe After Effects", groupAr: "أدوبي أفتر إفيكتس" },
  { nameEn: "Adobe After Effects - Advanced", nameAr: "أفتر إفيكتس - متقدم", groupEn: "Adobe After Effects", groupAr: "أدوبي أفتر إفيكتس" },
  { nameEn: "Adobe Illustrator - Basics", nameAr: "إليستريتور - أساسيات", groupEn: "Adobe Illustrator", groupAr: "أدوبي إليستريتور" },
  { nameEn: "Adobe InDesign - Basics", nameAr: "إنديزاين - أساسيات", groupEn: "Adobe InDesign", groupAr: "أدوبي إنديزاين" },
  { nameEn: "Adobe Lightroom", nameAr: "لايتروم", groupEn: "Adobe Lightroom", groupAr: "أدوبي لايتروم" },
  { nameEn: "iMovie", nameAr: "آي موفي", groupEn: "iMovie", groupAr: "آي موفي" },
  { nameEn: "Final Cut Pro", nameAr: "فاينل كت برو", groupEn: "Final Cut Pro", groupAr: "فاينل كت برو" },
  { nameEn: "Videography - Basics", nameAr: "التصوير المرئي - أساسيات", groupEn: "Videography", groupAr: "التصوير المرئي" },
  { nameEn: "Videography - Advanced", nameAr: "التصوير المرئي - متقدم", groupEn: "Videography", groupAr: "التصوير المرئي" },
  { nameEn: "Photography - Basics", nameAr: "التصوير الفوتوغرافي - أساسيات", groupEn: "Photography", groupAr: "التصوير الفوتوغرافي" },
  { nameEn: "Photography - Advanced", nameAr: "التصوير الفوتوغرافي - متقدم", groupEn: "Photography", groupAr: "التصوير الفوتوغرافي" },
  { nameEn: "Animation - Basics", nameAr: "الرسوم المتحركة - أساسيات", groupEn: "Animation", groupAr: "الرسوم المتحركة" },
  { nameEn: "Scriptwriting & Screenwriting", nameAr: "كتابة السيناريو", groupEn: "Scriptwriting - Screenwriting", groupAr: "كتابة السيناريو" },
  { nameEn: "Media Writing", nameAr: "الكتابة الإعلامية", groupEn: "Media Writing", groupAr: "الكتابة الإعلامية" },
];

// ─── Medicine subcategories ───────────────────────────────────────────────────
const medicineSubcategories = [
  { nameEn: "Cardio - Anatomy/Embryology/Histology", nameAr: "القلب - التشريح/الأجنة/الأنسجة", groupEn: "Cardiovascular", groupAr: "القلب والأوعية الدموية" },
  { nameEn: "Cardio - Physiology", nameAr: "القلب - الفسيولوجيا", groupEn: "Cardiovascular", groupAr: "القلب والأوعية الدموية" },
  { nameEn: "Cardio - Pathology", nameAr: "القلب - الباثولوجيا", groupEn: "Cardiovascular", groupAr: "القلب والأوعية الدموية" },
  { nameEn: "Cardio - Pharmacology", nameAr: "القلب - الدوائيات", groupEn: "Cardiovascular", groupAr: "القلب والأوعية الدموية" },
  { nameEn: "Cardio - Clinical", nameAr: "القلب - السريري", groupEn: "Cardiovascular", groupAr: "القلب والأوعية الدموية" },
  { nameEn: "Resp - Anatomy/Embryology/Histology", nameAr: "التنفس - التشريح/الأجنة/الأنسجة", groupEn: "Respiratory", groupAr: "الجهاز التنفسي" },
  { nameEn: "Resp - Physiology", nameAr: "التنفس - الفسيولوجيا", groupEn: "Respiratory", groupAr: "الجهاز التنفسي" },
  { nameEn: "Resp - Pathology", nameAr: "التنفس - الباثولوجيا", groupEn: "Respiratory", groupAr: "الجهاز التنفسي" },
  { nameEn: "Resp - Pharmacology", nameAr: "التنفس - الدوائيات", groupEn: "Respiratory", groupAr: "الجهاز التنفسي" },
  { nameEn: "Resp - Clinical", nameAr: "التنفس - السريري", groupEn: "Respiratory", groupAr: "الجهاز التنفسي" },
  { nameEn: "GI - Anatomy/Embryology/Histology", nameAr: "الجهاز الهضمي - التشريح/الأجنة/الأنسجة", groupEn: "Gastrointestinal", groupAr: "الجهاز الهضمي" },
  { nameEn: "GI - Physiology", nameAr: "الجهاز الهضمي - الفسيولوجيا", groupEn: "Gastrointestinal", groupAr: "الجهاز الهضمي" },
  { nameEn: "GI - Pathology", nameAr: "الجهاز الهضمي - الباثولوجيا", groupEn: "Gastrointestinal", groupAr: "الجهاز الهضمي" },
  { nameEn: "GI - Pharmacology", nameAr: "الجهاز الهضمي - الدوائيات", groupEn: "Gastrointestinal", groupAr: "الجهاز الهضمي" },
  { nameEn: "GI - Clinical", nameAr: "الجهاز الهضمي - السريري", groupEn: "Gastrointestinal", groupAr: "الجهاز الهضمي" },
  { nameEn: "Renal - Anatomy/Embryology/Histology", nameAr: "الكلى - التشريح/الأجنة/الأنسجة", groupEn: "Renal", groupAr: "الكلى" },
  { nameEn: "Renal - Physiology", nameAr: "الكلى - الفسيولوجيا", groupEn: "Renal", groupAr: "الكلى" },
  { nameEn: "Renal - Pathology", nameAr: "الكلى - الباثولوجيا", groupEn: "Renal", groupAr: "الكلى" },
  { nameEn: "Renal - Clinical", nameAr: "الكلى - السريري", groupEn: "Renal", groupAr: "الكلى" },
  { nameEn: "Endocrine - Physiology", nameAr: "الغدد الصماء - الفسيولوجيا", groupEn: "Endocrine", groupAr: "الغدد الصماء" },
  { nameEn: "Endocrine - Pathology", nameAr: "الغدد الصماء - الباثولوجيا", groupEn: "Endocrine", groupAr: "الغدد الصماء" },
  { nameEn: "Endocrine - Clinical", nameAr: "الغدد الصماء - السريري", groupEn: "Endocrine", groupAr: "الغدد الصماء" },
  { nameEn: "Reproductive - Physiology", nameAr: "الجهاز التناسلي - الفسيولوجيا", groupEn: "Reproductive", groupAr: "الجهاز التناسلي" },
  { nameEn: "Reproductive - Pathology", nameAr: "الجهاز التناسلي - الباثولوجيا", groupEn: "Reproductive", groupAr: "الجهاز التناسلي" },
  { nameEn: "Reproductive - Clinical", nameAr: "الجهاز التناسلي - السريري", groupEn: "Reproductive", groupAr: "الجهاز التناسلي" },
  { nameEn: "Hematology - Pathology", nameAr: "أمراض الدم - الباثولوجيا", groupEn: "Hematology", groupAr: "أمراض الدم" },
  { nameEn: "Hematology - Pharmacology", nameAr: "أمراض الدم - الدوائيات", groupEn: "Hematology", groupAr: "أمراض الدم" },
  { nameEn: "Musculoskeletal - Anatomy/Embryology/Histology", nameAr: "العضلات والهيكل - التشريح/الأجنة/الأنسجة", groupEn: "Musculoskeletal", groupAr: "الجهاز العضلي الهيكلي" },
  { nameEn: "Musculoskeletal - Pathology", nameAr: "العضلات والهيكل - الباثولوجيا", groupEn: "Musculoskeletal", groupAr: "الجهاز العضلي الهيكلي" },
  { nameEn: "Musculoskeletal - Clinical", nameAr: "العضلات والهيكل - السريري", groupEn: "Musculoskeletal", groupAr: "الجهاز العضلي الهيكلي" },
  { nameEn: "Biochemistry - Basics", nameAr: "الكيمياء الحيوية - أساسيات", groupEn: "Biochemistry", groupAr: "الكيمياء الحيوية" },
  { nameEn: "Biochemistry - Advanced", nameAr: "الكيمياء الحيوية - متقدم", groupEn: "Biochemistry", groupAr: "الكيمياء الحيوية" },
  { nameEn: "Neuro - Anatomy/Embryology/Histology", nameAr: "الأعصاب - التشريح/الأجنة/الأنسجة", groupEn: "Neurology", groupAr: "أمراض الأعصاب" },
  { nameEn: "Neuro - Physiology", nameAr: "الأعصاب - الفسيولوجيا", groupEn: "Neurology", groupAr: "أمراض الأعصاب" },
  { nameEn: "Neuro - Pathology", nameAr: "الأعصاب - الباثولوجيا", groupEn: "Neurology", groupAr: "أمراض الأعصاب" },
  { nameEn: "Neuro - Clinical", nameAr: "الأعصاب - السريري", groupEn: "Neurology", groupAr: "أمراض الأعصاب" },
  { nameEn: "General Anatomy", nameAr: "التشريح العام", groupEn: "Anatomy", groupAr: "علم التشريح" },
  { nameEn: "Physical Examination - All Types", nameAr: "الفحص السريري - جميع الأنواع", groupEn: "Physical Examination", groupAr: "الفحص السريري" },
  { nameEn: "Cardio Physical Examination", nameAr: "الفحص السريري - القلب", groupEn: "Physical Examination", groupAr: "الفحص السريري" },
  { nameEn: "Resp Physical Examination", nameAr: "الفحص السريري - التنفس", groupEn: "Physical Examination", groupAr: "الفحص السريري" },
  { nameEn: "Abdomen Physical Examination", nameAr: "الفحص السريري - البطن", groupEn: "Physical Examination", groupAr: "الفحص السريري" },
  { nameEn: "Internal Medicine - Basics", nameAr: "الطب الباطني - أساسيات", groupEn: "Internal Medicine", groupAr: "الطب الباطني" },
  { nameEn: "Cardiology", nameAr: "أمراض القلب", groupEn: "Internal Medicine", groupAr: "الطب الباطني" },
  { nameEn: "Endocrinology", nameAr: "الغدد الصماء", groupEn: "Internal Medicine", groupAr: "الطب الباطني" },
  { nameEn: "Gastroenterology", nameAr: "أمراض الجهاز الهضمي", groupEn: "Internal Medicine", groupAr: "الطب الباطني" },
  { nameEn: "Nephrology", nameAr: "أمراض الكلى", groupEn: "Internal Medicine", groupAr: "الطب الباطني" },
  { nameEn: "Infectious Disease", nameAr: "الأمراض المعدية", groupEn: "Internal Medicine", groupAr: "الطب الباطني" },
  { nameEn: "General Pediatrics", nameAr: "طب الأطفال العام", groupEn: "Pediatrics", groupAr: "طب الأطفال" },
  { nameEn: "Pediatric Cardiology", nameAr: "قلب الأطفال", groupEn: "Pediatrics", groupAr: "طب الأطفال" },
  { nameEn: "Pediatric Oncology", nameAr: "أورام الأطفال", groupEn: "Pediatrics", groupAr: "طب الأطفال" },
  { nameEn: "Pediatric Gastroenterology", nameAr: "جهاز هضمي الأطفال", groupEn: "Pediatrics", groupAr: "طب الأطفال" },
  { nameEn: "General Surgery", nameAr: "الجراحة العامة", groupEn: "Surgery", groupAr: "الجراحة" },
  { nameEn: "Orthopedic Surgery", nameAr: "جراحة العظام", groupEn: "Surgery", groupAr: "الجراحة" },
  { nameEn: "Neurosurgery", nameAr: "جراحة الأعصاب", groupEn: "Surgery", groupAr: "الجراحة" },
  { nameEn: "OB-GYN Basics", nameAr: "النساء والتوليد - أساسيات", groupEn: "OB-GYN", groupAr: "النساء والتوليد" },
  { nameEn: "OB-GYN - All Topics", nameAr: "النساء والتوليد - جميع المواضيع", groupEn: "OB-GYN", groupAr: "النساء والتوليد" },
  { nameEn: "General Psychiatry", nameAr: "الطب النفسي العام", groupEn: "Psychiatry", groupAr: "الطب النفسي" },
  { nameEn: "Anxiety Disorders", nameAr: "اضطرابات القلق", groupEn: "Psychiatry", groupAr: "الطب النفسي" },
  { nameEn: "Depression", nameAr: "الاكتئاب", groupEn: "Psychiatry", groupAr: "الطب النفسي" },
  { nameEn: "Autism", nameAr: "التوحد", groupEn: "Psychiatry", groupAr: "الطب النفسي" },
  { nameEn: "General Ophthalmology", nameAr: "طب العيون العام", groupEn: "Ophthalmology", groupAr: "طب العيون" },
  { nameEn: "General ENT", nameAr: "الأذن والأنف والحنجرة العام", groupEn: "ENT", groupAr: "الأذن والأنف والحنجرة" },
  { nameEn: "General Family Medicine", nameAr: "طب الأسرة العام", groupEn: "Family Medicine", groupAr: "طب الأسرة" },
  { nameEn: "General Microbiology", nameAr: "علم الأحياء الدقيقة العام", groupEn: "Microbiology", groupAr: "علم الأحياء الدقيقة" },
  { nameEn: "General Immunology", nameAr: "علم المناعة العام", groupEn: "Immunology", groupAr: "علم المناعة" },
  { nameEn: "General Pharmacology", nameAr: "علم الأدوية العام", groupEn: "Pharmacology", groupAr: "علم الأدوية" },
  { nameEn: "Clinical Pharmacology", nameAr: "الدوائيات السريرية", groupEn: "Pharmacology", groupAr: "علم الأدوية" },
  { nameEn: "Nutrition - Basics", nameAr: "التغذية - أساسيات", groupEn: "Nutrition", groupAr: "التغذية" },
  { nameEn: "Clinical Nutrition", nameAr: "التغذية السريرية", groupEn: "Nutrition", groupAr: "التغذية" },
  { nameEn: "Introduction To Nursing", nameAr: "مقدمة في التمريض", groupEn: "Nursing", groupAr: "التمريض" },
  { nameEn: "Pharmacology For Nursing", nameAr: "الدوائيات للتمريض", groupEn: "Nursing", groupAr: "التمريض" },
  { nameEn: "Adult Health Nursing", nameAr: "تمريض صحة البالغين", groupEn: "Nursing", groupAr: "التمريض" },
  { nameEn: "Mental Health Nursing", nameAr: "تمريض الصحة النفسية", groupEn: "Nursing", groupAr: "التمريض" },
  { nameEn: "General Epidemiology", nameAr: "علم الأوبئة العام", groupEn: "Other Medical Subjects", groupAr: "مواضيع طبية أخرى" },
  { nameEn: "General Pathophysiology", nameAr: "الفسيولوجيا المرضية العامة", groupEn: "Other Medical Subjects", groupAr: "مواضيع طبية أخرى" },
  { nameEn: "General Toxicology", nameAr: "علم السموم العام", groupEn: "Other Medical Subjects", groupAr: "مواضيع طبية أخرى" },
];

// ─── Music subcategories ──────────────────────────────────────────────────────
const musicSubcategories = [
  { nameEn: "Music - KG 1 - KG 2", nameAr: "موسيقى - روضة 1 - روضة 2", groupEn: "Kindergarten", groupAr: "رياض الأطفال" },
  { nameEn: "Music - Private School Grade 1-6", nameAr: "موسيقى - مدرسة خاصة 1-6", groupEn: "School — Private", groupAr: "المدرسة الخاصة" },
  { nameEn: "Music - Private School Grade 7-12", nameAr: "موسيقى - مدرسة خاصة 7-12", groupEn: "School — Private", groupAr: "المدرسة الخاصة" },
  { nameEn: "Music - Public School Grade 1-6", nameAr: "موسيقى - مدرسة حكومية 1-6", groupEn: "School — Public", groupAr: "المدرسة الحكومية" },
  { nameEn: "Music - Public School Intermediate", nameAr: "موسيقى - مدرسة حكومية متوسط", groupEn: "School — Public", groupAr: "المدرسة الحكومية" },
  { nameEn: "Music Theory - Basics", nameAr: "نظرية الموسيقى - أساسيات", groupEn: "Music Theory", groupAr: "نظرية الموسيقى" },
  { nameEn: "Music Theory - Advanced", nameAr: "نظرية الموسيقى - متقدم", groupEn: "Music Theory", groupAr: "نظرية الموسيقى" },
  { nameEn: "Arabic Music Theory", nameAr: "نظرية الموسيقى العربية", groupEn: "Arabic Music Theory", groupAr: "نظرية الموسيقى العربية" },
  { nameEn: "Music Composition & Songwriting", nameAr: "التأليف الموسيقي وكتابة الأغاني", groupEn: "Music Composition & Songwriting", groupAr: "التأليف الموسيقي وكتابة الأغاني" },
  { nameEn: "Music Production", nameAr: "الإنتاج الموسيقي", groupEn: "Music Production", groupAr: "الإنتاج الموسيقي" },
  { nameEn: "Music History & Appreciation", nameAr: "تاريخ الموسيقى والتذوق الفني", groupEn: "Music History & Appreciation", groupAr: "تاريخ الموسيقى والتذوق الفني" },
  { nameEn: "Voice & Vocals", nameAr: "الغناء والصوت", groupEn: "Voice & Vocals", groupAr: "الغناء والصوت" },
  { nameEn: "Piano", nameAr: "البيانو", groupEn: "Instruments — Keyboard", groupAr: "آلات لوحة المفاتيح" },
  { nameEn: "Keyboard", nameAr: "الكيبورد", groupEn: "Instruments — Keyboard", groupAr: "آلات لوحة المفاتيح" },
  { nameEn: "Guitar - Acoustic", nameAr: "الجيتار الصوتي", groupEn: "Instruments — Guitar", groupAr: "آلات الغيتار" },
  { nameEn: "Guitar - Electric", nameAr: "الجيتار الكهربائي", groupEn: "Instruments — Guitar", groupAr: "آلات الغيتار" },
  { nameEn: "Oud", nameAr: "العود", groupEn: "Instruments — Arabic", groupAr: "الآلات العربية" },
  { nameEn: "Violin", nameAr: "الكمان", groupEn: "Instruments — Strings", groupAr: "الآلات الوترية" },
  { nameEn: "Cello", nameAr: "التشيلو", groupEn: "Instruments — Strings", groupAr: "الآلات الوترية" },
  { nameEn: "Flute", nameAr: "الفلوت", groupEn: "Instruments — Wind", groupAr: "الآلات النفخية" },
  { nameEn: "Drums & Percussion", nameAr: "الطبول والإيقاع", groupEn: "Instruments — Percussion", groupAr: "الآلات الإيقاعية" },
  { nameEn: "Ukulele", nameAr: "اليوكيليلي", groupEn: "Instruments — Ukulele", groupAr: "اليوكيليلي" },
];

// ─── Science subcategories ────────────────────────────────────────────────────
const scienceSubcategories = [
  { nameEn: "Science - KG 1 - KG 2", nameAr: "علوم - روضة 1 - روضة 2", groupEn: "Kindergarten", groupAr: "رياض الأطفال" },
  { nameEn: "Science - Private School Grade 1-3", nameAr: "علوم - مدرسة خاصة 1-3", groupEn: "Private School", groupAr: "المدرسة الخاصة" },
  { nameEn: "Science - Private School Grade 4-6", nameAr: "علوم - مدرسة خاصة 4-6", groupEn: "Private School", groupAr: "المدرسة الخاصة" },
  { nameEn: "Science - Private School Grade 7-12", nameAr: "علوم - مدرسة خاصة 7-12", groupEn: "Private School", groupAr: "المدرسة الخاصة" },
  { nameEn: "Science - Public School Grade 1-6", nameAr: "علوم - مدرسة حكومية 1-6", groupEn: "Public School", groupAr: "المدرسة الحكومية" },
  { nameEn: "Science - Public School Intermediate", nameAr: "علوم - مدرسة حكومية متوسط", groupEn: "Public School", groupAr: "المدرسة الحكومية" },
  { nameEn: "Science - Public School Secondary", nameAr: "علوم - مدرسة حكومية ثانوي", groupEn: "Public School", groupAr: "المدرسة الحكومية" },
  // Biology
  { nameEn: "General Biology", nameAr: "الأحياء العامة", groupEn: "Biology", groupAr: "الأحياء" },
  { nameEn: "Medical Biology", nameAr: "الأحياء الطبية", groupEn: "Biology", groupAr: "الأحياء" },
  { nameEn: "Molecular Biology", nameAr: "الأحياء الجزيئية", groupEn: "Biology", groupAr: "الأحياء" },
  { nameEn: "Human Biology", nameAr: "الأحياء البشرية", groupEn: "Biology", groupAr: "الأحياء" },
  { nameEn: "Microbiology", nameAr: "علم الأحياء الدقيقة", groupEn: "Biology", groupAr: "الأحياء" },
  { nameEn: "Biochemistry", nameAr: "الكيمياء الحيوية", groupEn: "Biology", groupAr: "الأحياء" },
  { nameEn: "Genetics", nameAr: "الوراثة", groupEn: "Biology", groupAr: "الأحياء" },
  { nameEn: "Ecology", nameAr: "علم البيئة", groupEn: "Biology", groupAr: "الأحياء" },
  // Chemistry
  { nameEn: "General Chemistry", nameAr: "الكيمياء العامة", groupEn: "Chemistry", groupAr: "الكيمياء" },
  { nameEn: "Organic Chemistry", nameAr: "الكيمياء العضوية", groupEn: "Chemistry", groupAr: "الكيمياء" },
  { nameEn: "Inorganic Chemistry", nameAr: "الكيمياء اللاعضوية", groupEn: "Chemistry", groupAr: "الكيمياء" },
  { nameEn: "Analytical Chemistry", nameAr: "الكيمياء التحليلية", groupEn: "Chemistry", groupAr: "الكيمياء" },
  { nameEn: "Physical Chemistry", nameAr: "الكيمياء الفيزيائية", groupEn: "Chemistry", groupAr: "الكيمياء" },
  { nameEn: "Pharmaceutical Chemistry", nameAr: "الكيمياء الصيدلانية", groupEn: "Chemistry", groupAr: "الكيمياء" },
  // Physics
  { nameEn: "General Physics - Basics", nameAr: "الفيزياء العامة - أساسيات", groupEn: "Physics", groupAr: "الفيزياء" },
  { nameEn: "General Physics - Intermediate", nameAr: "الفيزياء العامة - متوسط", groupEn: "Physics", groupAr: "الفيزياء" },
  { nameEn: "General Physics - Advanced", nameAr: "الفيزياء العامة - متقدم", groupEn: "Physics", groupAr: "الفيزياء" },
  { nameEn: "Physics For Engineers", nameAr: "الفيزياء للمهندسين", groupEn: "Physics", groupAr: "الفيزياء" },
  { nameEn: "Quantum Mechanics", nameAr: "ميكانيكا الكم", groupEn: "Physics", groupAr: "الفيزياء" },
  { nameEn: "Electromagnetics Theory", nameAr: "نظرية الكهرومغناطيسية", groupEn: "Physics", groupAr: "الفيزياء" },
  // Environmental Science
  { nameEn: "Environmental Science", nameAr: "علوم البيئة", groupEn: "Environmental Science", groupAr: "علوم البيئة" },
  // Astronomy
  { nameEn: "General Astronomy", nameAr: "علم الفلك العام", groupEn: "Astronomy", groupAr: "علم الفلك" },
  // Standardized Tests
  { nameEn: "IELTS Science", nameAr: "آيلتس - علوم", groupEn: "Standardized Tests", groupAr: "الاختبارات المعيارية" },
  { nameEn: "SAT Science", nameAr: "سات - علوم", groupEn: "Standardized Tests", groupAr: "الاختبارات المعيارية" },
];

// ─── Social Studies subcategories ─────────────────────────────────────────────
const socialStudiesSubcategories = [
  { nameEn: "Social Studies - KG 1 - KG 2", nameAr: "دراسات اجتماعية - روضة", groupEn: "Kindergarten", groupAr: "رياض الأطفال" },
  { nameEn: "Social Studies - Private School Grade 1-6", nameAr: "دراسات اجتماعية - مدرسة خاصة 1-6", groupEn: "Private School", groupAr: "المدرسة الخاصة" },
  { nameEn: "Social Studies - Private School Grade 7-12", nameAr: "دراسات اجتماعية - مدرسة خاصة 7-12", groupEn: "Private School", groupAr: "المدرسة الخاصة" },
  { nameEn: "Social Studies - Public School Grade 1-6", nameAr: "دراسات اجتماعية - مدرسة حكومية 1-6", groupEn: "Public School", groupAr: "المدرسة الحكومية" },
  { nameEn: "Social Studies - Public School Intermediate", nameAr: "دراسات اجتماعية - مدرسة حكومية متوسط", groupEn: "Public School", groupAr: "المدرسة الحكومية" },
  { nameEn: "Social Studies - Public School Secondary", nameAr: "دراسات اجتماعية - مدرسة حكومية ثانوي", groupEn: "Public School", groupAr: "المدرسة الحكومية" },
  // History
  { nameEn: "Islamic History", nameAr: "التاريخ الإسلامي", groupEn: "History", groupAr: "التاريخ" },
  { nameEn: "History Of Bahrain", nameAr: "تاريخ البحرين", groupEn: "History", groupAr: "التاريخ" },
  { nameEn: "American History", nameAr: "التاريخ الأمريكي", groupEn: "History", groupAr: "التاريخ" },
  { nameEn: "British History", nameAr: "التاريخ البريطاني", groupEn: "History", groupAr: "التاريخ" },
  { nameEn: "General History", nameAr: "التاريخ العام", groupEn: "History", groupAr: "التاريخ" },
  { nameEn: "Citizenship", nameAr: "المواطنة", groupEn: "History", groupAr: "التاريخ" },
  // Philosophy
  { nameEn: "Ancient Philosophy", nameAr: "الفلسفة القديمة", groupEn: "Philosophy", groupAr: "الفلسفة" },
  { nameEn: "Modern Philosophy", nameAr: "الفلسفة الحديثة", groupEn: "Philosophy", groupAr: "الفلسفة" },
  { nameEn: "Contemporary Philosophy", nameAr: "الفلسفة المعاصرة", groupEn: "Philosophy", groupAr: "الفلسفة" },
  { nameEn: "Logic", nameAr: "المنطق", groupEn: "Philosophy", groupAr: "الفلسفة" },
  { nameEn: "Ethics", nameAr: "الأخلاق", groupEn: "Philosophy", groupAr: "الفلسفة" },
  { nameEn: "Philosophy Of Science", nameAr: "فلسفة العلوم", groupEn: "Philosophy", groupAr: "الفلسفة" },
  // Sociology
  { nameEn: "Introduction To Sociology", nameAr: "مقدمة في علم الاجتماع", groupEn: "Sociology", groupAr: "علم الاجتماع" },
  { nameEn: "Sociology Of Development", nameAr: "علم اجتماع التنمية", groupEn: "Sociology", groupAr: "علم الاجتماع" },
  { nameEn: "Sociology Of Arabian Gulf", nameAr: "علم اجتماع الخليج العربي", groupEn: "Sociology", groupAr: "علم الاجتماع" },
  { nameEn: "Methods Of Social Research", nameAr: "مناهج البحث الاجتماعي", groupEn: "Sociology", groupAr: "علم الاجتماع" },
  { nameEn: "Introduction To Anthropology", nameAr: "مقدمة في علم الأنثروبولوجيا", groupEn: "Sociology", groupAr: "علم الاجتماع" },
  // Psychology / Political Science
  { nameEn: "Introduction To Political Sciences", nameAr: "مقدمة في العلوم السياسية", groupEn: "Psychology", groupAr: "علم النفس" },
  { nameEn: "Principles Of International Relations", nameAr: "مبادئ العلاقات الدولية", groupEn: "Psychology", groupAr: "علم النفس" },
  { nameEn: "Comparative Political Systems", nameAr: "الأنظمة السياسية المقارنة", groupEn: "Psychology", groupAr: "علم النفس" },
  { nameEn: "Geopolitics", nameAr: "الجغرافيا السياسية", groupEn: "Psychology", groupAr: "علم النفس" },
];

// ─── Special Learning subcategories ──────────────────────────────────────────
const specialLearningSubcategories = [
  { nameEn: "Dyslexia - KG English", nameAr: "عسر القراءة - روضة إنجليزي", groupEn: "Kindergarten", groupAr: "رياض الأطفال" },
  { nameEn: "Dyslexia - KG Arabic", nameAr: "عسر القراءة - روضة عربي", groupEn: "Kindergarten", groupAr: "رياض الأطفال" },
  { nameEn: "Dyslexia - KG Math", nameAr: "عسر القراءة - روضة رياضيات", groupEn: "Kindergarten", groupAr: "رياض الأطفال" },
  { nameEn: "ADHD - KG English", nameAr: "اضطراب نقص الانتباه - روضة إنجليزي", groupEn: "Kindergarten", groupAr: "رياض الأطفال" },
  { nameEn: "ADHD - KG Arabic", nameAr: "اضطراب نقص الانتباه - روضة عربي", groupEn: "Kindergarten", groupAr: "رياض الأطفال" },
  { nameEn: "ADHD - KG Math", nameAr: "اضطراب نقص الانتباه - روضة رياضيات", groupEn: "Kindergarten", groupAr: "رياض الأطفال" },
  { nameEn: "Special Learning - Private School Grade 1-6", nameAr: "التعليم الخاص - مدرسة خاصة 1-6", groupEn: "Private School", groupAr: "المدرسة الخاصة" },
  { nameEn: "Special Learning - Private School Grade 7-12", nameAr: "التعليم الخاص - مدرسة خاصة 7-12", groupEn: "Private School", groupAr: "المدرسة الخاصة" },
  { nameEn: "Special Learning - Public School Grade 1-6", nameAr: "التعليم الخاص - مدرسة حكومية 1-6", groupEn: "Public School", groupAr: "المدرسة الحكومية" },
  { nameEn: "Special Learning - Public School Intermediate", nameAr: "التعليم الخاص - مدرسة حكومية متوسط", groupEn: "Public School", groupAr: "المدرسة الحكومية" },
  { nameEn: "Special Learning - Public School Secondary", nameAr: "التعليم الخاص - مدرسة حكومية ثانوي", groupEn: "Public School", groupAr: "المدرسة الحكومية" },
  { nameEn: "Dyscalculia - Math", nameAr: "عسر الحساب - رياضيات", groupEn: "University", groupAr: "الجامعة" },
  { nameEn: "Dyscalculia - All Subjects", nameAr: "عسر الحساب - جميع المواد", groupEn: "University", groupAr: "الجامعة" },
  { nameEn: "Hearing Disorder - Math", nameAr: "ضعف السمع - رياضيات", groupEn: "University", groupAr: "الجامعة" },
  { nameEn: "Dyslexia - Arabic", nameAr: "عسر القراءة - عربي", groupEn: "University", groupAr: "الجامعة" },
  { nameEn: "Physical Disability - Math", nameAr: "إعاقة جسدية - رياضيات", groupEn: "University", groupAr: "الجامعة" },
  { nameEn: "ADHD - Math", nameAr: "اضطراب نقص الانتباه - رياضيات", groupEn: "University", groupAr: "الجامعة" },
];

const appSettings = [
  { key: "app_name", value: "Nibras", description: "App display name" },
  { key: "app_name_ar", value: "نبراس", description: "App display name in Arabic" },
  { key: "min_session_minutes", value: "30", description: "Minimum booking session duration in minutes" },
  { key: "max_session_minutes", value: "480", description: "Maximum booking session duration in minutes" },
  { key: "support_email", value: "support@nibras.com", description: "Support contact email" },
  { key: "tutor_approval_required", value: "true", description: "Require admin approval for new tutors" },
  { key: "allow_registrations", value: "true", description: "Allow new user registrations" },
];

// Map of category name → subcategory array
const subcategoryMap: Record<string, typeof architectureSubcategories> = {
  Architecture: architectureSubcategories,
  Business: businessSubcategories,
  Certification: certificationSubcategories,
  Classroom: classroomSubcategories,
  College: collegeSubcategories,
  Engineering: engineeringSubcategories,
  Islamic: islamicSubcategories,
  Languages: languagesSubcategories,
  Law: lawSubcategories,
  Math: mathSubcategories,
  Media: mediaSubcategories,
  Medicine: medicineSubcategories,
  Music: musicSubcategories,
  Science: scienceSubcategories,
  "Social Studies": socialStudiesSubcategories,
  "Special Learning": specialLearningSubcategories,
};

async function main() {
  console.log("🌱 Starting seed...");

  // Admin user
  const adminHash = await hashPassword("Admin@123456");
  const admin = await prisma.user.upsert({
    where: { email: "admin@nibras.com" },
    update: {},
    create: {
      email: "admin@nibras.com",
      passwordHash: adminHash,
      name: "Admin",
      nameAr: "المدير",
      role: "ADMIN",
    },
  });
  console.log(`✅ Admin user: ${admin.email}`);

  // Demo student
  const studentHash = await hashPassword("Student@123456");
  const student = await prisma.user.upsert({
    where: { email: "student@nibras.com" },
    update: {},
    create: {
      email: "student@nibras.com",
      passwordHash: studentHash,
      name: "Demo Student",
      nameAr: "طالب تجريبي",
      role: "STUDENT",
    },
  });
  console.log(`✅ Demo student: ${student.email}`);

  // Seed categories
  for (const cat of categories) {
    await prisma.category.upsert({
      where: { nameEn: cat.nameEn },
      update: {},
      create: cat,
    });
  }
  console.log(`✅ ${categories.length} categories seeded`);

  // Seed subcategories for all categories
  for (const [catName, subcategories] of Object.entries(subcategoryMap)) {
    const cat = await prisma.category.findUnique({ where: { nameEn: catName } });
    if (!cat) {
      console.warn(`⚠️  Category not found: ${catName}`);
      continue;
    }
    for (const sub of subcategories) {
      await prisma.subcategory.upsert({
        where: { categoryId_nameEn: { categoryId: cat.id, nameEn: sub.nameEn } },
        update: {},
        create: { ...sub, categoryId: cat.id },
      });
    }
    console.log(`  ✅ ${subcategories.length} subcategories → ${catName}`);
  }

  // App settings
  for (const setting of appSettings) {
    await prisma.appSetting.upsert({
      where: { key: setting.key },
      update: { value: setting.value },
      create: setting,
    });
  }
  console.log(`✅ ${appSettings.length} app settings seeded`);

  console.log("\n✅ Seed complete!");
  console.log("   Admin login:   admin@nibras.com / Admin@123456");
  console.log("   Student login: student@nibras.com / Student@123456");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
