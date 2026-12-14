import {visitTool} from './local-workspace-core.mjs';
try{const match=location.pathname.match(/^\/(?:en\/)?tools\/([a-z0-9-]+)\/?$/);if(match)visitTool(localStorage,match[1])}catch{}
