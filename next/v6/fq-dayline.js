/* The "part of the day" bar was removed on 26 Dec 2026 (it repeated the salah card). Only the live-watch button stays here. */
document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('#mWatch'))location.href=location.pathname.replace(/[^/]*$/,'')+'live/'});
