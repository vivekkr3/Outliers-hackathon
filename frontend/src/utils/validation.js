
export const initialApplication = {
  name: "",
  email: "",
  phone: "",
  address: "",
  service: "",
  documents: {
    identityProof: null,
    addressProof: null,
    incomeProof: null
  }
};

// Determine documents required for a service

export function getRequiredDocuments(service) {
  const documents = [
    {
      key: "identityProof",
      label: "Identity Proof"
    },
    {
      key: "addressProof",
      label: "Address Proof"
    }
  ];

  if (service === "premium") {
    documents.push({
      key: "incomeProof",
      label: "Income Proof"
    });
  }

  return documents;
}

// Validate document type and size

export function validateDocument(file) {
  if (!file) {
    return "Document is required.";
  }

  // If already uploaded and stored in Cloudinary/MongoDB
  if (file.cloudinaryAssetId || file.cloudinaryPublicId || file.isUploaded) {
    return "";
  }

  const allowedTypes = [
    "application/pdf",
    "image/jpeg",
    "image/png"
  ];

  if (!allowedTypes.includes(file.type)) {
    return "Only PDF, JPG and PNG files are allowed.";
  }

  if (file.size <= 0) {
    return "Document cannot be empty.";
  }

  if (file.size > 5 * 1024 * 1024) {
    return "Document must be smaller than 5 MB.";
  }

  return "";
}

// Validate the complete application

export function validateApplication(data) {
  const requirements = [
    {
      key: "name",
      label: "Full Name",
      valid: (data.name || "").trim().length >= 2,
      message: "Please enter your full name.",
      step: 1
    },
    {
      key: "email",
      label: "Email Address",
      valid: /^[^\s@]+@[^\s@]+\.[^\s@]+$/
        .test((data.email || "").trim()),
      message: "Please enter a valid email address.",
      step: 1
    },
    {
      key: "phone",
      label: "Phone Number",
      valid: /^\d{10}$/.test(data.phone || ""),
      message: "Please enter a valid 10-digit phone number.",
      step: 1
    },
    {
      key: "address",
      label: "Residential Address",
      valid: (data.address || "").trim().length >= 5,
      message: "Please enter your residential address.",
      step: 1
    },
    {
      key: "service",
      label: "Service Type",
      valid: ["standard", "premium"].includes(data.service),
      message: "Please select a valid service.",
      step: 1
    }
  ];

  const requiredDocuments = getRequiredDocuments(
    data.service
  );

  requiredDocuments.forEach((document) => {
    const file = data.documents?.[document.key];

    const error = validateDocument(file);

    requirements.push({
      key: document.key,
      label: document.label,
      valid: error === "",
      message: error,
      step: 2
    });
  });

  const completed = requirements.filter(
    (item) => item.valid
  ).length;

  const missing = requirements.filter(
    (item) => !item.valid
  );

  const total = requirements.length;

  const completeness = Math.round(
    (completed / total) * 100
  );

  return {
    requirements,
    completed,
    total,
    missing,
    completeness,
    canSubmit: missing.length === 0
  };
}
