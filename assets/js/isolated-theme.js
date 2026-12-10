// No storage, network, messages or parent access: keep the sandbox opaque.
// Embedded documents inherit their preferred color scheme from the iframe host.
(function(){
 'use strict';
 const media=matchMedia('(prefers-color-scheme: dark)');
 const apply=()=>{document.documentElement.dataset.theme=media.matches?'dark':'light';};
 apply();
 if(media.addEventListener)media.addEventListener('change',apply);else if(media.addListener)media.addListener(apply);
})();
