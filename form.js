document.addEventListener('DOMContentLoaded',()=>{
  // helper: show/hide modal
  const modalOverlay = document.getElementById('modalOverlay');
  const modalClose = document.getElementById('modalClose');
  const showLoginBtn = document.getElementById('showLoginBtn');
  const showRegisterBtn = document.getElementById('showRegisterBtn');
  const modalLoginForm = document.getElementById('modalLoginForm');
  const modalRegisterForm = document.getElementById('modalRegisterForm');
  const toRegisterFromLogin = document.getElementById('toRegisterFromLogin');
  const toLoginFromRegister = document.getElementById('toLoginFromRegister');

  function openModal(which){
    if(!modalOverlay) return;
    // ensure only the correct overlay is shown by adding open class to modalOverlay
    modalOverlay.hidden = false;
    modalOverlay.classList.add('open');
    // show the requested form
    if(which === 'login'){
      if(modalRegisterForm) modalRegisterForm.hidden = true;
      if(modalLoginForm) modalLoginForm.hidden = false;
      // focus first input
      const el = modalLoginForm && modalLoginForm.querySelector('input[name="user"]');
      if(el) el.focus();
    } else {
      if(modalLoginForm) modalLoginForm.hidden = true;
      if(modalRegisterForm) modalRegisterForm.hidden = false;
      const el = modalRegisterForm && modalRegisterForm.querySelector('input[name="username"]');
      if(el) el.focus();
    }
  }

  function closeModal(){
    if(!modalOverlay) return;
    modalOverlay.hidden = true;
    modalOverlay.classList.remove('open');
  }

  if(showLoginBtn) showLoginBtn.addEventListener('click',()=> openModal('login'));
  if(showRegisterBtn) showRegisterBtn.addEventListener('click',()=> openModal('register'));
  if(modalClose) modalClose.addEventListener('click', closeModal);
  if(modalOverlay) modalOverlay.addEventListener('click',(e)=>{ if(e.target===modalOverlay) closeModal(); });
  if(toRegisterFromLogin) toRegisterFromLogin.addEventListener('click',()=> openModal('register'));
  if(toLoginFromRegister) toLoginFromRegister.addEventListener('click',()=> openModal('login'));

  // Registration validation (works for both modal and standalone page)
  function handleRegisterSubmission(form){
    const termsAccepted = localStorage.getItem('digibarangay_terms_accepted') === '1';
    form.addEventListener('submit',(e)=>{
      e.preventDefault();
      const f = form.elements;
      if(!f.username.value.trim() || !f.email.value.trim() || !f.password.value){ alert('Please fill required account fields.'); return; }
      if(f.password.value.length < 6){ alert('Password must be at least 6 characters.'); return; }
      if(f.password.value !== f.passwordConfirm.value){ alert('Passwords do not match.'); return; }
      if(!f.fullname.value.trim() || !f.age.value){ alert('Please complete required personal information.'); return; }
      if(!termsAccepted){ alert('You must accept the Terms & Conditions before registering.'); location.href='./terms.html'; return; }
      if(f.contact.value){ const pat = /^09\d{2}-\d{4}-\d{4}$/; if(!pat.test(f.contact.value)){ alert('Contact number format invalid. Use 09XX-XXXX-XXXX'); return; } }
      // store a minimal demo user record so we can prefill login fields
      try{
        const demoUser = { username: f.username.value.trim(), email: f.email.value.trim() };
        localStorage.setItem('digibarangay_registered_user', JSON.stringify(demoUser));
      }catch(e){ console.warn('Could not save demo user', e); }
      localStorage.removeItem('digibarangay_terms_accepted');
      alert('Account registered (demo). Redirecting to login...');
      // If this form is inside a modal, close modal; otherwise redirect to login page
      if(form.closest && form.closest('.modal')){
        closeModal();
        // also open standalone login page in case user wants it
        window.location.href = './login.html';
      } else {
        window.location.href = './login.html';
      }
    });
  }

  // Login handling (works for modal and standalone page)
  function handleLoginSubmission(form){
    form.addEventListener('submit',(e)=>{
      e.preventDefault();
      const user = form.elements['user'].value.trim();
      const pw = form.elements['password'].value;
      if(!user || !pw){ alert('Enter username/email and password.'); return; }
      // For demo: mark as logged in, set role (admin/resident) and redirect
      try{
        localStorage.setItem('digibarangay_logged_in','1');
        // determine admin by explicit demo credential (e.g. 'admin' or 'admin@barangay.local')
        const low = user.toLowerCase();
        const isAdmin = (low === 'admin' || low === 'admin@barangay.local');
        if(isAdmin){ localStorage.setItem('digibarangay_role','admin'); }
        else { localStorage.setItem('digibarangay_role','resident'); }
        // also remember which user logged in (store as username/email depending on input)
        const reg = localStorage.getItem('digibarangay_registered_user');
        if(!reg){ const demo = user.includes('@') ? { username: '', email: user } : { username: user, email: '' }; localStorage.setItem('digibarangay_registered_user', JSON.stringify(demo)); }
      }catch(err){ console.warn('login storage error', err); }
      // close modal if present then redirect to appropriate area
      try{ if(typeof closeModal === 'function') closeModal(); }catch(e){}
      const role = localStorage.getItem('digibarangay_role');
      if(role === 'admin') window.location.href = './admin.html';
      else window.location.href = './dashboard.html';
    });
  }

  // attach to modal forms if present
  if(modalRegisterForm) handleRegisterSubmission(modalRegisterForm);
  if(modalLoginForm) handleLoginSubmission(modalLoginForm);

  // password toggle buttons (eye icon)
  const toggleButtons = document.querySelectorAll('.toggle-pw');
  toggleButtons.forEach(btn=>{
    btn.addEventListener('click',()=>{
      const wrapper = btn.closest('.input-with-toggle');
      if(!wrapper) return;
      const input = wrapper.querySelector('input');
      if(!input) return;
      if(input.type === 'password'){ input.type = 'text'; btn.textContent = '🙈'; }
      else { input.type = 'password'; btn.textContent = '👁️'; }
      input.focus();
    });
  });

  // attach to standalone forms on register/login pages as before
  const registerForm = document.getElementById('registerForm');
  if(registerForm) handleRegisterSubmission(registerForm);
  const loginForm = document.getElementById('loginForm');
  if(loginForm) handleLoginSubmission(loginForm);

  // Prefill login fields if a demo registered user exists
  try{
    const stored = localStorage.getItem('digibarangay_registered_user');
    if(stored){
      const u = JSON.parse(stored);
      // prefill standalone login form
      if(loginForm){
        const inp = loginForm.elements['user'];
        if(inp && !inp.value) inp.value = u.username || u.email || '';
      }
      // prefill modal login form
      if(modalLoginForm){
        const inp2 = modalLoginForm.elements['user'];
        if(inp2 && !inp2.value) inp2.value = u.username || u.email || '';
      }
    }
  }catch(err){ console.warn('prefill login error', err); }

  // Data Privacy modal handling
  const privacyModal = document.getElementById('privacyModal');
  const privacyClose = document.getElementById('privacyClose');
  const openPrivacyLinks = document.querySelectorAll('.open-privacy');
  const agreeTermsCheckbox = document.getElementById('agreeTermsCheckbox');
  const agreePrivacyCheckbox = document.getElementById('agreePrivacyCheckbox');
  const privacySubmit = document.getElementById('privacySubmit');

  function updatePrivacySubmit(){
    if(!privacySubmit) return;
    try{
      const a = agreeTermsCheckbox || document.getElementById('agreeTermsCheckbox');
      const b = agreePrivacyCheckbox || document.getElementById('agreePrivacyCheckbox');
      const ok = (a && a.checked) && (b && b.checked);
      privacySubmit.disabled = !ok;
    }catch(err){
      console.error('updatePrivacySubmit error', err);
      privacySubmit.disabled = true;
    }
  }

  openPrivacyLinks.forEach(link=>{
    link.addEventListener('click',(e)=>{
      e.preventDefault();
      if(!privacyModal) return;
      privacyModal.hidden = false;
      privacyModal.classList.add('open');
    });
  });

  if(privacyClose) privacyClose.addEventListener('click',()=>{ if(privacyModal){ privacyModal.hidden = true; privacyModal.classList.remove('open'); } });
  if(privacyModal) privacyModal.addEventListener('click',(e)=>{ if(e.target === privacyModal){ privacyModal.hidden = true; privacyModal.classList.remove('open'); } });

  if(agreeTermsCheckbox) agreeTermsCheckbox.addEventListener('change', updatePrivacySubmit);
  if(agreePrivacyCheckbox) agreePrivacyCheckbox.addEventListener('change', updatePrivacySubmit);

  if(privacySubmit){
    privacySubmit.addEventListener('click',()=>{
      try{
        // store acceptance and close
        localStorage.setItem('digibarangay_privacy_accepted','1');
        console.log('privacy accepted saved');
        // close modal robustly
        if(privacyModal){
            privacyModal.hidden = true;
            privacyModal.classList.remove('open');
          }
        // visual confirmation
        alert('Thank you. You have accepted the Terms & Data Privacy Notice.');
      }catch(err){
        console.error('privacySubmit error', err);
        alert('An error occurred while saving acceptance. Please try again.');
        if(privacyModal){ privacyModal.hidden = true; privacyModal.classList.remove('open'); }
      }
    });
  }

  // Login modal handling on homepage
  const loginModal = document.getElementById('loginModal');
  const loginModalClose = document.getElementById('loginModalClose');
  const topLoginBtn = document.getElementById('topLogin');
  const loginModalForm = document.getElementById('loginModalForm');
  const loginBack = document.getElementById('loginBack');

  // Register modal elements
  const registerModal = document.getElementById('registerModal');
  const registerModalClose = document.getElementById('registerModalClose');
  const registerModalForm = document.getElementById('registerModalForm');
  const registerBack = document.getElementById('registerBack');
  const openRegisterLinks = document.querySelectorAll('.open-register');

  if(topLoginBtn){
    topLoginBtn.addEventListener('click', (e)=>{
      e.preventDefault();
      if(loginModal){ loginModal.hidden = false; loginModal.classList.add('open');
        // focus first input
        const first = loginModal.querySelector('input[name="user"]'); if(first) first.focus();
      }
    });
  }

  // open register modal when links/buttons with .open-register are clicked
  openRegisterLinks.forEach(link=>{
    link.addEventListener('click',(e)=>{
      e.preventDefault();
      if(registerModal){ registerModal.hidden = false; registerModal.classList.add('open');
        const first = registerModal.querySelector('input[name="username"]'); if(first) first.focus();
      }
    });
  });

  if(loginModalClose) loginModalClose.addEventListener('click', ()=>{ if(loginModal){ loginModal.hidden = true; loginModal.classList.remove('open'); } });
  if(loginModal) loginModal.addEventListener('click',(e)=>{ if(e.target === loginModal){ loginModal.hidden = true; loginModal.classList.remove('open'); } });
  if(loginBack) loginBack.addEventListener('click', ()=>{ if(loginModal){ loginModal.hidden = true; loginModal.classList.remove('open'); } });

  // Register modal handlers
  if(registerModalClose) registerModalClose.addEventListener('click', ()=>{ if(registerModal){ registerModal.hidden = true; registerModal.classList.remove('open'); } });
  if(registerModal) registerModal.addEventListener('click',(e)=>{ if(e.target === registerModal){ registerModal.hidden = true; registerModal.classList.remove('open'); } });
  if(registerBack) registerBack.addEventListener('click', ()=>{ if(registerModal){ registerModal.hidden = true; registerModal.classList.remove('open'); } });


  // attach register modal form handler if present
  if(registerModalForm) handleRegisterSubmission(registerModalForm);

  if(loginModalForm) handleLoginSubmission(loginModalForm);
  // initialize submit enabled state in case checkboxes were pre-checked
  updatePrivacySubmit();
});
