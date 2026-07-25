var contacts = JSON.parse(localStorage.getItem("contacts")) || [];
var currentImageBase64 = "";

function saveContactsToStorage() {
  localStorage.setItem("contacts", JSON.stringify(contacts));
}

function openAddModal() {
  document.getElementById("editIndex").value = "-1";
  document.getElementById("modalTitle").innerText = "Add New Contact";
  
  document.getElementById("contactName").value = "";
  document.getElementById("contactPhone").value = "";
  document.getElementById("contactEmail").value = "";
  document.getElementById("contactAddress").value = "";
  document.getElementById("favoritecheckbox").checked = false;
  document.getElementById("emergencycheckbox").checked = false;
  
  currentImageBase64 = "";
  document.getElementById("contactImage").value = "";
  document.getElementById("userImage").src = "";
  document.getElementById("userImage").classList.add("d-none");
  document.getElementById("icon").classList.remove("d-none");

  clearValidationErrors();
  document.getElementById("wrapperForm").classList.remove("d-none");
}

function openEditModal(index) {
  var contact = contacts[index];

  document.getElementById("editIndex").value = index;
  document.getElementById("modalTitle").innerText = "Edit Contact";

  document.getElementById("contactName").value = contact.name;
  document.getElementById("contactPhone").value = contact.phone;
  document.getElementById("contactEmail").value = contact.email;
  document.getElementById("contactAddress").value = contact.address;
  document.getElementById("favoritecheckbox").checked = contact.isFavorite;
  document.getElementById("emergencycheckbox").checked = contact.isEmergency;

  currentImageBase64 = contact.image || "";
  var imgElement = document.getElementById("userImage");
  var iconElement = document.getElementById("icon");
  
  if (contact.image) {
    imgElement.src = contact.image;
    imgElement.classList.remove("d-none");
    iconElement.classList.add("d-none");
  } else {
    imgElement.src = "";
    imgElement.classList.add("d-none");
    iconElement.classList.remove("d-none");
  }
  document.getElementById("contactImage").value = "";

  clearValidationErrors();
  document.getElementById("wrapperForm").classList.remove("d-none");
}

function closeModal() {
  document.getElementById("wrapperForm").classList.add("d-none");
}

function convertToBase64() {
  var fileInput = document.getElementById("contactImage");
  var file = fileInput.files[0];
  if (file) {
    var reader = new FileReader();
    reader.onload = function(e) {
      currentImageBase64 = e.target.result;
      var imgElement = document.getElementById("userImage");
      var iconElement = document.getElementById("icon");
      
      imgElement.src = currentImageBase64;
      imgElement.classList.remove("d-none");
      iconElement.classList.add("d-none");
    };
    reader.readAsDataURL(file);
  }
}

function validateName() {
  var name = document.getElementById("contactName").value.trim();
  var nameRegex = /^[a-zA-Z\s]{2,50}$/;
  if (!nameRegex.test(name)) {
    document.getElementById("nameAlert").classList.remove("d-none");
    document.getElementById("contactName").classList.add("is-invalid");
    return false;
  } else {
    document.getElementById("nameAlert").classList.add("d-none");
    document.getElementById("contactName").classList.remove("is-invalid");
    return true;
  }
}

function validatePhone() {
  var phone = document.getElementById("contactPhone").value.trim();
  var phoneRegex = /^01[0125][0-9]{8}$/;
  if (!phoneRegex.test(phone)) {
    document.getElementById("phoneAlert").classList.remove("d-none");
    document.getElementById("contactPhone").classList.add("is-invalid");
    return false;
  } else {
    document.getElementById("phoneAlert").classList.add("d-none");
    document.getElementById("contactPhone").classList.remove("is-invalid");
    return true;
  }
}

function validateEmail() {
  var email = document.getElementById("contactEmail").value.trim();
  if (email !== "") {
    var emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      document.getElementById("emailAlert").classList.remove("d-none");
      document.getElementById("contactEmail").classList.add("is-invalid");
      return false;
    }
  }
  document.getElementById("emailAlert").classList.add("d-none");
  document.getElementById("contactEmail").classList.remove("is-invalid");
  return true;
}

function validateFields() {
  var isNameValid = validateName();
  var isPhoneValid = validatePhone();
  var isEmailValid = validateEmail();
  return isNameValid && isPhoneValid && isEmailValid;
}

function clearValidationErrors() {
  document.getElementById("nameAlert").classList.add("d-none");
  document.getElementById("contactName").classList.remove("is-invalid");
  document.getElementById("phoneAlert").classList.add("d-none");
  document.getElementById("contactPhone").classList.remove("is-invalid");
  document.getElementById("emailAlert").classList.add("d-none");
  document.getElementById("contactEmail").classList.remove("is-invalid");
}

function isPhoneDuplicate(phoneToCheck, currentIndex) {
  for (var i = 0; i < contacts.length; i++) {
    if (contacts[i].phone === phoneToCheck && i !== currentIndex) {
      return true;
    }
  }
  return false;
}

function saveContact() {
  var editIndex = parseInt(document.getElementById("editIndex").value);
  var name = document.getElementById("contactName").value.trim();
  var phone = document.getElementById("contactPhone").value.trim();
  var email = document.getElementById("contactEmail").value.trim();
  var address = document.getElementById("contactAddress").value.trim();
  var isFavorite = document.getElementById("favoritecheckbox").checked;
  var isEmergency = document.getElementById("emergencycheckbox").checked;

  if (!validateFields()) {
    return;
  }

  if (isPhoneDuplicate(phone, editIndex)) {
    alert("This phone number is already registered to another contact.");
    return;
  }

  var contactObj = {
    name: name,
    phone: phone,
    email: email,
    address: address,
    isFavorite: isFavorite,
    isEmergency: isEmergency,
    image: currentImageBase64
  };

  if (editIndex === -1) {
    contacts.push(contactObj);
  } else {
    contacts[editIndex] = contactObj;
  }

  saveContactsToStorage();
  closeModal();
  updateUI();
}

function deleteContact(index) {
  if (confirm("Are you sure you want to delete " + contacts[index].name + "?")) {
    contacts.splice(index, 1);
    saveContactsToStorage();
    updateUI();
  }
}

function updateUI() {
  renderMainList(contacts);
  renderSidebars();
  updateCounters();
}

function renderMainList(contactsArray) {
  var listContainer = document.getElementById("contactRow");
  
  if (contactsArray.length === 0) {
    listContainer.innerHTML = 
      '<div class="col-12 text-center py-5 shadow-sm rounded-4 bg-white border mt-3">' +
        '<div class="text-muted mb-3"><i class="fa-regular fa-address-card fa-3x"></i></div>' +
        '<h5 class="fw-bold m-0 text-dark">No contacts found</h5>' +
        '<p class="text-muted">Click "Add Contact" to get started</p>' +
      '</div>';
    return;
  }

  var html = "";

  for (var i = 0; i < contactsArray.length; i++) {
    var item = contactsArray[i];
    var realIndex = contacts.indexOf(item); 

    var avatarHTML = item.image 
      ? '<img src="' + item.image + '" class="rounded-circle shadow-sm" style="width: 50px; height: 50px; object-fit: cover;" />'
      : '<div class="avatar-placeholder rounded-circle text-center d-flex justify-content-center align-items-center bg-primary text-white" style="width: 50px; height: 50px;"><i class="fa-solid fa-user fs-5"></i></div>';

    html += '<div class="col-md-6">' +
      '<div class="contact-card card-main p-3 h-100">' +
        '<div class="d-flex align-items-center justify-content-between mb-3">' +
          '<div class="d-flex align-items-center gap-3">' +
            avatarHTML +
            '<div>' +
              '<h5 class="contact-name">' + item.name + '</h5>' +
              '<span class="text-muted small">' + item.phone + '</span>' +
            '</div>' +
          '</div>' +
          '<div>' +
            (item.isFavorite ? '<span class="badge bg-warning text-dark mb-1 d-block"><i class="fa-solid fa-star"></i> Fav</span>' : '') +
            (item.isEmergency ? '<span class="badge bg-danger d-block"><i class="fa-solid fa-heart-pulse"></i> Emergency</span>' : '') +
          '</div>' +
        '</div>' +
        '<div class="contact-info-list text-muted small mb-3">' +
          (item.email ? '<div><i class="fa-solid fa-envelope me-2"></i>' + item.email + '</div>' : '') +
          (item.address ? '<div><i class="fa-solid fa-location-dot me-2"></i>' + item.address + '</div>' : '') +
        '</div>' +
        '<div class="contact-card-actions mt-auto pt-2">' +
          '<div class="contact-actions-right ms-auto">' +
            '<button class="contact-action-btn pen-btn" onclick="openEditModal(' + realIndex + ')"><i class="fa-regular fa-pen-to-square"></i></button>' +
            '<button class="contact-action-btn delete-btn" onclick="deleteContact(' + realIndex + ')"><i class="fa-regular fa-trash-can"></i></button>' +
          '</div>' +
        '</div>' +
      '</div>' +
    '</div>';
  }

  listContainer.innerHTML = html;
}

function renderSidebars() {
  var favHTML = "";
  var emergHTML = "";

  for (var i = 0; i < contacts.length; i++) {
    var c = contacts[i];

    var favAvatar = c.image 
      ? '<img src="' + c.image + '" class="rounded-circle" style="width: 35px; height: 35px; object-fit: cover;" />'
      : '<div class="side-avatar bg-warning text-white"><i class="fa-solid fa-user"></i></div>';

    var emergAvatar = c.image 
      ? '<img src="' + c.image + '" class="rounded-circle" style="width: 35px; height: 35px; object-fit: cover;" />'
      : '<div class="side-avatar bg-danger text-white"><i class="fa-solid fa-user"></i></div>';

    if (c.isFavorite) {
      favHTML += '<div class="side-contact-card favorite-card">' +
        '<div class="d-flex align-items-center gap-2">' +
          favAvatar +
          '<div><b class="side-contact-name d-block">' + c.name + '</b><small class="text-muted side-contact-phone">' + c.phone + '</small></div>' +
        '</div>' +
      '</div>';
    }

    if (c.isEmergency) {
      emergHTML += '<div class="side-contact-card emergency-card">' +
        '<div class="d-flex align-items-center gap-2">' +
          emergAvatar +
          '<div><b class="side-contact-name d-block text-danger">' + c.name + '</b><small class="text-muted side-contact-phone">' + c.phone + '</small></div>' +
        '</div>' +
      '</div>';
    }
  }

  document.getElementById("favoritesRow").innerHTML = favHTML || '<p class="text-muted text-center py-3 small">No favorites yet</p>';
  document.getElementById("emergencyRow").innerHTML = emergHTML || '<p class="text-muted text-center py-3 small">No emergency contacts</p>';
}

function updateCounters() {
  var total = contacts.length;
  var favCount = 0;
  var emergCount = 0;

  for (var i = 0; i < contacts.length; i++) {
    if (contacts[i].isFavorite) favCount++;
    if (contacts[i].isEmergency) emergCount++;
  }

  document.getElementById("totalCount").innerText = total;
  document.getElementById("favCount").innerText = favCount;
  document.getElementById("emergCount").innerText = emergCount;
}

function searchContacts() {
  var query = document.getElementById("searchInput").value.toLowerCase();
  var filtered = [];

  for (var i = 0; i < contacts.length; i++) {
    var item = contacts[i];
    var matchedName = item.name.toLowerCase().indexOf(query) !== -1;
    var matchedPhone = item.phone.indexOf(query) !== -1;
    var matchedEmail = item.email && item.email.toLowerCase().indexOf(query) !== -1;

    if (matchedName || matchedPhone || matchedEmail) {
      filtered.push(item);
    }
  }

  renderMainList(filtered);
}

updateUI();