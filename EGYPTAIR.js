// الثوابت
const CONSTANTS = {
    EXTRA_BAG_COST: 1000,
    EXTRA_WEIGHT_COST: 50,
    MAX_BAG_WEIGHT: 50,
    MAX_BAGS_COUNT: 10,
};

let passenger = {
    firstName: "", lastName: "", typeName: "",
    allowedBags: 0, allowedWeight: 0,
    actualBags: 0, totalWeight: 0,
    extraBags: 0, extraWeight: 0, totalCost: 0
};

function updateAllowances() {
    const typeSelect = document.getElementById("ticketType");
    const infoDiv = document.getElementById("allowanceInfo");
    const choice = parseInt(typeSelect.value);
    
    let text = "";
    switch(choice) {
        case 1: text = "حقيبة واحدة (32 كجم) + 2 حقيبة يد"; break;
        case 2: text = "حقيبة واحدة (23 كجم) + حقيبة يد"; break;
        case 3: text = "حقيبتان (32 كجم/لكل حقيبة) + 2 حقيبة يد"; break;
        case 4: text = "حقيبتان (23 كجم/لكل حقيبة) + حقيبة يد"; break;
        case 5: text = "حقيبتان (32 كجم/لكل حقيبة) + حقيبة يد"; break;
    }
    infoDiv.innerText = text;
}

function generateWeightInputs() {
    let numBags = parseInt(document.getElementById("numBags").value) || 0;
    const container = document.getElementById("weightsContainer");
    
    if (numBags > CONSTANTS.MAX_BAGS_COUNT) {
        alert(`عفواً، الحد الأقصى المسموح به هو ${CONSTANTS.MAX_BAGS_COUNT} حقائب لكل مسافر.`);
        document.getElementById("numBags").value = CONSTANTS.MAX_BAGS_COUNT;
        numBags = CONSTANTS.MAX_BAGS_COUNT;
    }

    container.innerHTML = ""; 

    if (numBags > 0) {
        container.style.display = "block";
        const label = document.createElement("p");
        label.innerText = `أوزان الحقائب (الحد الأقصى ${CONSTANTS.MAX_BAG_WEIGHT} كجم):`;
        label.style.color = "#00305B";
        label.style.marginBottom = "10px";
        label.style.fontSize = "0.9rem";
        container.appendChild(label);

        for (let i = 1; i <= numBags; i++) {
            const input = document.createElement("input");
            input.type = "number";
            input.placeholder = `وزن الحقيبة ${i} (كجم)`;
            input.className = "weight-input";
            input.step = "0.1";
            input.style.marginBottom = "8px";
            container.appendChild(input);
        }
    } else {
        container.style.display = "none";
    }
}

function calculateTicket() {
    const fName = document.getElementById("firstName").value;
    const lName = document.getElementById("lastName").value;
    const typeVal = document.getElementById("ticketType").value;
    const numBags = parseInt(document.getElementById("numBags").value) || 0;

    if (!fName || !lName || !typeVal) {
        alert("يرجى إكمال جميع البيانات المطلوبة.");
        return;
    }

    const weightInputs = document.querySelectorAll(".weight-input");
    let currentTotalWeight = 0;
    
    for (let i = 0; i < weightInputs.length; i++) {
        let w = parseFloat(weightInputs[i].value) || 0;
        
        if (w > CONSTANTS.MAX_BAG_WEIGHT) {
            alert(`تنبيه: الحقيبة رقم ${i+1} تتجاوز الحد المسموح (${CONSTANTS.MAX_BAG_WEIGHT} كجم).`);
            weightInputs[i].style.borderColor = "red";
            weightInputs[i].focus();
            return; 
        } else {
            weightInputs[i].style.borderColor = "#e0e0e0";
        }
        currentTotalWeight += w;
    }

    passenger.firstName = fName;
    passenger.lastName = lName;
    passenger.actualBags = numBags;
    passenger.totalWeight = currentTotalWeight;
    
    setPassengerTypeData(parseInt(typeVal));

    passenger.extraBags = Math.max(0, passenger.actualBags - passenger.allowedBags);
    const totalAllowedWeight = passenger.allowedBags * passenger.allowedWeight;
    passenger.extraWeight = Math.max(0, passenger.totalWeight - totalAllowedWeight);

    passenger.totalCost = (passenger.extraBags * CONSTANTS.EXTRA_BAG_COST) + 
                          (passenger.extraWeight * CONSTANTS.EXTRA_WEIGHT_COST);

    displayTicket();
}

function setPassengerTypeData(typeId) {
    switch(typeId) {
        case 1: passenger.typeName = "Business Class"; passenger.allowedBags = 1; passenger.allowedWeight = 32; break;
        case 2: passenger.typeName = "Economy Class"; passenger.allowedBags = 1; passenger.allowedWeight = 23; break;
        case 3: passenger.typeName = "Business, Star Mempership"; passenger.allowedBags = 2; passenger.allowedWeight = 32; break;
        case 4: passenger.typeName = "Economy, Star Mempership"; passenger.allowedBags = 2; passenger.allowedWeight = 23; break;
        case 5: passenger.typeName = "Business, Normal Mempership"; passenger.allowedBags = 2; passenger.allowedWeight = 32; break;
    }
}

function displayTicket() {
    document.getElementById("tName").innerText = passenger.firstName + " " + passenger.lastName;
    document.getElementById("tClass").innerText = passenger.typeName;
    document.getElementById("tBags").innerText = passenger.actualBags + " Pcs";
    document.getElementById("tWeight").innerText = passenger.totalWeight + " Kg";
    
    document.getElementById("tExtraBagsCost").innerText = (passenger.extraBags * CONSTANTS.EXTRA_BAG_COST) + " EGP";
    document.getElementById("tExtraWeightCost").innerText = (passenger.extraWeight * CONSTANTS.EXTRA_WEIGHT_COST) + " EGP";
    document.getElementById("tTotal").innerText = passenger.totalCost + " EGP";

    document.getElementById("calcBtn").style.display = "none";
    document.getElementById("ticketSection").classList.remove("hidden");
    document.getElementById("ticketSection").scrollIntoView({ behavior: 'smooth' });
}

function recalculate() {
    document.getElementById("ticketSection").classList.add("hidden");
    document.getElementById("calcBtn").style.display = "block";
    const inputs = document.querySelectorAll(".weight-input");
    if(inputs.length > 0) inputs[0].focus();
}

function resetSystem() {
    document.getElementById("baggageForm").reset();
    document.getElementById("weightsContainer").innerHTML = "";
    document.getElementById("weightsContainer").style.display = "none";
    document.getElementById("allowanceInfo").innerText = "";
    recalculate();
    document.getElementById("firstName").focus();
}

// دالة الطباعة (Old Format - Vector PDF)
function downloadPDF() {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();
    
    // الألوان الرسمية
    const navy = [0, 48, 91];
    const gold = [212, 175, 55];
    const gray = [245, 245, 245];

    // --- رسم الهيكل الرسمي (Header/Frame/Footer) ---

    // 1. الرأس الأزرق
    doc.setFillColor(...navy);
    doc.rect(0, 0, 210, 35, 'F');
    
    doc.setTextColor(...gold);
    doc.setFontSize(24);
    doc.setFont("helvetica", "bold");
    doc.text("EGYPTAIR", 105, 22, null, null, "center");
    
    // 2. إطار التذكرة
    doc.setDrawColor(200, 200, 200);
    doc.setLineWidth(0.5);
    doc.roundedRect(15, 45, 180, 160, 3, 3);

    // 3. العنوان
    doc.setTextColor(0, 0, 0);
    doc.setFontSize(14);
    doc.setFont("helvetica", "normal");
    doc.text("EXCESS BAGGAGE RECEIPT", 105, 60, null, null, "center");
    
    doc.setDrawColor(...gold);
    doc.setLineWidth(1);
    doc.line(40, 65, 170, 65);

    // --- بيانات المسافر (تثبيت المحاذاة بدقة) ---
    // العمود الأول X = 25 | العمود الثاني X = 115
    
    let y = 85;
    
    // عناوين الصف الأول
    doc.setFontSize(10);
    doc.setTextColor(100, 100, 100);
    doc.text("PASSENGER NAME", 25, y);
    doc.text("CLASS", 115, y); // تم إزالة / ARABIC لتجنب التشوه
    
    y += 7;
    // قيم الصف الأول
    doc.setFontSize(12);
    doc.setTextColor(0, 0, 0);
    doc.setFont("helvetica", "bold");
    
    // استخدام المتغيرات
    const fullName = passenger.firstName + " " + passenger.lastName;
    doc.text(fullName, 25, y);
    doc.text(passenger.typeName, 115, y);

    y += 20;
    // عناوين الصف الثاني
    doc.setFontSize(10);
    doc.setTextColor(100, 100, 100);
    doc.setFont("helvetica", "normal");
    doc.text("CHECKED BAGS", 25, y);
    doc.text("TOTAL WEIGHT", 115, y);

    y += 7;
    // قيم الصف الثاني
    doc.setFontSize(12);
    doc.setTextColor(0, 0, 0);
    doc.setFont("helvetica", "bold");
    doc.text(passenger.actualBags.toString() + " Pcs", 25, y);
    doc.text(passenger.totalWeight.toString() + " Kg", 115, y);

    // --- التفاصيل المالية ---
    y += 25;
    doc.setFillColor(...gray);
    doc.rect(20, y, 170, 45, 'F');
    
    y += 10;
    doc.setFontSize(11);
    doc.setTextColor(...navy);
    doc.text("CHARGES BREAKDOWN:", 25, y);
    
    y += 10;
    doc.setFontSize(10);
    doc.setTextColor(0, 0, 0);
    doc.setFont("helvetica", "normal");
    
    // تفاصيل الحقائب
    doc.text(`Extra Bags (${passenger.extraBags} x 1000 EGP)`, 25, y);
    doc.text(`${passenger.extraBags * CONSTANTS.EXTRA_BAG_COST} EGP`, 185, y, null, null, "right");
    
    y += 10;
    // تفاصيل الوزن
    doc.text(`Overweight (${passenger.extraWeight} Kg x 50 EGP)`, 25, y);
    doc.text(`${passenger.extraWeight * CONSTANTS.EXTRA_WEIGHT_COST} EGP`, 185, y, null, null, "right");

    // --- الإجمالي (Footer) ---
    y += 35;
    doc.setFillColor(...gold);
    doc.rect(15, 185, 180, 20, 'F');
    
    doc.setTextColor(...navy);
    doc.setFontSize(16);
    doc.setFont("helvetica", "bold");
    doc.text(`TOTAL PAID:   ${passenger.totalCost} EGP`, 105, 198, null, null, "center");

    // التاريخ
    const date = new Date().toLocaleDateString('en-GB');
    doc.setFontSize(9);
    doc.setTextColor(150, 150, 150);
    doc.text(`Date: ${date}`, 105, 215, null, null, "center");

    doc.save("EgyptAir_Official_Receipt.pdf");
}
// دالة للتحقق من المدخلات (تسمح فقط بالحروف العربية/التحليزية والمسافات)
function validateNameInput(input) 
{
    // المعادلة تعني: استبدل أي شيء ليس (حرفاً إنجليزياً أو عربياً أو مسافة) بفراغ
    input.value = input.value.replace(/[^a-zA-Z\u0600-\u06FF\s]/g, '');
}