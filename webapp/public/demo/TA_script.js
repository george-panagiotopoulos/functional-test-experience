//const { LibManifestPlugin } = require("webpack");

var keycloak;
var keycloakUsername = '';
var keycloakUserid = '';
var gotConfig = false;
var sessionDead;
var sessionWarn = SESSIONTIMEOUTWARN;
var sessionExpiry = SESSIONTIMEOUT;

//CONFIG is in CSA_config.js and retrieved by retrieveConfig() called by initKeycloak() and onLoadProcessing()
var KEYCLOAKURL;            // keycloak root url
var KEYCLOAKREALM;          // keycloak realm
var KEYCLOAKCLIENT;         // keycloak client (app)
var KEYCLOAKREDIRECT;       // URL keycloak should redirect back to
var KEYCLOAKLOGOUTREDIRECT; // URL keycloak should redirect to aftel logout
var TBSERVERROOTURL;        // Root URL for Transact Explorer APIs
var TESERVER;               // Address of Transact Explorer server
var TRANSACTAPIPREFIX;      // Transact API prefix
var MOCKSERVERROOTURL;      // Root URL for mock server
var FETCHMOCKROOTURL;       // Root URL for fetch-mock
var LOGURL;                 // URL for logging client-side errors
var DIRECTION;              // Inital direction - ltr or rtl
var LANGUAGE;               // Initial language code
var LANGUAGES;              // Available languages
var TIMES;                  // Available time formats
var PASSKEYCLOAKTOKEN;      // Pass Keycloak token to APIs?
var PERMISSIONSURL;         // Permissions URL
var CUSTOMJSURL;            // Custom javascript URL
var TRANSLATIONSURL;        // (External) Translations URL
var externalTranslations;   // External Translations
var MENUURL;                // Transact Explorer Menu API suffix
var ADDITIONALLOGOUTURL;    // Additional logout URL 

var tokenData = {};
var modelTokenData = { token:'', refreshToken:'', username:'', userid:'', language:'', direction:'', role:'', t24son:''};

function retrieveConfig(){
  if (!gotConfig) {
    if (CONFIG) {
      window["CONFIG"] = CONFIG;
      KEYCLOAKURL = CONFIG.KEYCLOAKURL;
      KEYCLOAKREALM = CONFIG.KEYCLOAKREALM;
      KEYCLOAKCLIENT = CONFIG.KEYCLOAKCLIENT;
      KEYCLOAKREDIRECT = CONFIG.KEYCLOAKREDIRECT;
      KEYCLOAKLOGOUTREDIRECT = CONFIG.KEYCLOAKLOGOUTREDIRECT;
      TBSERVERROOTURL = CONFIG.TBSERVERROOTURL;
      TESERVER = CONFIG.TESERVER;
      TRANSACTAPIPREFIX = CONFIG.TRANSACTAPIPREFIX;
      MOCKSERVERROOTURL = CONFIG.MOCKSERVERROOTURL;
      FETCHMOCKROOTURL = CONFIG.FETCHMOCKROOTURL;
      LOGURL = CONFIG.LOGURL;
      DIRECTION = CONFIG.DIRECTION;
      LANGUAGE = CONFIG.LANGUAGE;
      LANGUAGES = CONFIG.LANGUAGES;
      TIMES = CONFIG.TIMES;
      PASSKEYCLOAKTOKEN = CONFIG.PASSKEYCLOAKTOKEN;
      PERMISSIONSURL = CONFIG.PERMISSIONSURL;
      CUSTOMJSURL = CONFIG.CUSTOMJSURL;
      TRANSLATIONSURL = CONFIG.TRANSLATIONSURL;
      MENUURL = CONFIG.MENUURL;
      ADDITIONALLOGOUTURL = CONFIG.ADDITIONALLOGOUTURL;
	  
 			// Replace $HOSTNAME$ and $PORT$ with the current page location as available
	    KEYCLOAKURL = KEYCLOAKURL.replaceAll('$HOSTNAME$',window.location.hostname);
	    KEYCLOAKURL = KEYCLOAKURL.replaceAll('$PORT$',window.location.port);
	    KEYCLOAKREDIRECT = KEYCLOAKREDIRECT.replaceAll('$HOSTNAME$',window.location.hostname);
	    KEYCLOAKREDIRECT = KEYCLOAKREDIRECT.replaceAll('$PORT$',window.location.port);
	    KEYCLOAKLOGOUTREDIRECT = KEYCLOAKLOGOUTREDIRECT.replaceAll('$HOSTNAME$',window.location.hostname);
	    KEYCLOAKLOGOUTREDIRECT = KEYCLOAKLOGOUTREDIRECT.replaceAll('$PORT$',window.location.port);
	    TBSERVERROOTURL = TBSERVERROOTURL.replaceAll('$HOSTNAME$',window.location.hostname);
	    TBSERVERROOTURL = TBSERVERROOTURL.replaceAll('$PORT$',window.location.port);
	    TESERVER = TESERVER.replaceAll('$HOSTNAME$',window.location.hostname);
	    TESERVER = TESERVER.replaceAll('$PORT$',window.location.port);
	    TRANSACTAPIPREFIX = TRANSACTAPIPREFIX.replaceAll('$HOSTNAME$',window.location.hostname);
	    TRANSACTAPIPREFIX = TRANSACTAPIPREFIX.replaceAll('$PORT$',window.location.port);
	    MOCKSERVERROOTURL = MOCKSERVERROOTURL.replaceAll('$HOSTNAME$',window.location.hostname);
	    MOCKSERVERROOTURL = MOCKSERVERROOTURL.replaceAll('$PORT$',window.location.port);
	    FETCHMOCKROOTURL = FETCHMOCKROOTURL.replaceAll('$HOSTNAME$',window.location.hostname);
	    FETCHMOCKROOTURL = FETCHMOCKROOTURL.replaceAll('$PORT$',window.location.port);
	    LOGURL = LOGURL.replaceAll('$HOSTNAME$',window.location.hostname);
	    LOGURL = LOGURL.replaceAll('$PORT$',window.location.port);
	    PERMISSIONSURL = PERMISSIONSURL.replaceAll('$HOSTNAME$',window.location.hostname);
	    PERMISSIONSURL = PERMISSIONSURL.replaceAll('$PORT$',window.location.port);
	    CUSTOMJSURL = CUSTOMJSURL.replaceAll('$HOSTNAME$',window.location.hostname);
	    CUSTOMJSURL = CUSTOMJSURL.replaceAll('$PORT$',window.location.port);
      if (TRANSLATIONSURL){
	      TRANSLATIONSURL = TRANSLATIONSURL.replaceAll('$HOSTNAME$',window.location.hostname);
	      TRANSLATIONSURL = TRANSLATIONSURL.replaceAll('$PORT$',window.location.port);
      }
	    MENUURL = MENUURL.replaceAll('$HOSTNAME$',window.location.hostname);
	    MENUURL = MENUURL.replaceAll('$PORT$',window.location.port);
	    ADDITIONALLOGOUTURL = ADDITIONALLOGOUTURL.replaceAll('$HOSTNAME$',window.location.hostname);
	    ADDITIONALLOGOUTURL = ADDITIONALLOGOUTURL.replaceAll('$PORT$',window.location.port);

      for(var i = 0; i < HEALTHCHECK.length;i++){
        HEALTHCHECK[i].endpoint = HEALTHCHECK[i].endpoint.replaceAll('$HOSTNAME$',window.location.hostname);
        HEALTHCHECK[i].endpoint = HEALTHCHECK[i].endpoint.replaceAll('$PORT$',window.location.port);
      }
      for(var i = 0; i < HEALTHCHECK_PRELOGIN.length;i++){
        HEALTHCHECK_PRELOGIN[i].endpoint = HEALTHCHECK_PRELOGIN[i].endpoint.replaceAll('$HOSTNAME$',window.location.hostname);
        HEALTHCHECK_PRELOGIN[i].endpoint = HEALTHCHECK_PRELOGIN[i].endpoint.replaceAll('$PORT$',window.location.port);
      }
      top["HEALTHCHECK"]=HEALTHCHECK;
      top["HEALTHCHECK_PRELOGIN"]=HEALTHCHECK_PRELOGIN;

      top["TBSERVERROOTURL"] = TBSERVERROOTURL;
      top["TESERVER"] = TESERVER;
      top["MENUURL"] = MENUURL;
      top["TRANSACTAPIPREFIX"] = TRANSACTAPIPREFIX;
      top["MOCKSERVERROOTURL"] = MOCKSERVERROOTURL;
      top["FETCHMOCKROOTURL"] = FETCHMOCKROOTURL;
      top["LOGURL"] = LOGURL;
      top["DEFAULTDIRECTION"] = CONFIG.DIRECTION;
      top["DEFAULTLANGUAGE"] = CONFIG.LANGUAGE;
      top["DEFAULTDATEFORMAT"] = CONFIG.DATEFORMAT;
      top["DEFAULTTIMEFORMAT"] = CONFIG.TIMEFORMAT;
      top["DEFAULTNUMERICFORMAT"] = CONFIG.NUMERICFORMAT;
      top["DEFAULTTASKBARLOCATION"] = CONFIG.TASKBARLOCATION;
      top["PASSKEYCLOAKTOKEN"] = CONFIG.PASSKEYCLOAKTOKEN;
      top["LANGUAGES"] = LANGUAGES;
      top["TIMES"] = TIMES;

      gotConfig = true;
    }
  }
}


// save token only
function saveTokenData(){
  if (JSON.stringify(tokenData) != '{}'){
	  sessionStorage.setItem('tokenData', JSON.stringify(tokenData));
  }
}


function saveKeyCloakTokenData(){
  sessionStorage.setItem('kc_token', keycloak.token);
  sessionStorage.setItem('kc_refreshToken', keycloak.refreshToken);
  tokenData.token = keycloak.token;
  tokenData.refreshToken = keycloak.refreshToken;
  saveTokenData();
  if (top["AUTHENTICATION"] == 'KEYCLOAK') {
    startsessionWarn();
  }
  if (keycloak.idTokenParsed && keycloak.idTokenParsed.preferred_username) {
    top["loginName"] = keycloak.idTokenParsed.preferred_username;
    sessionStorage.setItem('loginName', keycloak.idTokenParsed.preferred_username);
  }
}


function initKeyCloak() {
  if (logging) {console.log("initKeyCloak");}
  retrieveConfig();

  if (window["AUTHENTICATION"] == 'KEYCLOAK'){
    keycloak = new Keycloak({
      url: KEYCLOAKURL,
      realm: KEYCLOAKREALM,
      clientId: KEYCLOAKCLIENT
    });
  } else {
    keycloak = new customIAM({
      url: KEYCLOAKURL,
      realm: KEYCLOAKREALM,
      clientId: KEYCLOAKCLIENT
    });
  }

  top["keycloak"] = keycloak;
  top["saveKeyCloakTokenData"] = saveKeyCloakTokenData;
  top["SESSIONTIMEOUT"] = SESSIONTIMEOUT;
  
  keycloak.onTokenExpired = () => {
		console.log(new Date());
		console.log('KeyCloak token expired.');
	  // must keycloak.updateToken before next use
	}

  const oldtoken = sessionStorage.getItem('kc_token');
  const oldrefreshtoken = sessionStorage.getItem('kc_refreshToken');
	keycloak.init({checkLoginIframe:false, onLoad: 'login-required', redirectUri:KEYCLOAKREDIRECT, token:oldtoken, refreshToken:oldrefreshtoken})
	.then(function(authenticated) {
		sessionStorage.setItem('kc_token', keycloak.token);
		sessionStorage.setItem('kc_refreshToken', keycloak.refreshToken);

    keycloakUsername = keycloak.idTokenParsed.name;
    keycloakUserid = keycloak.idTokenParsed.preferred_username;
    
    tokenData.token = keycloak.token;
		tokenData.refreshToken = keycloak.refreshToken;
    tokenData.username = keycloak.idTokenParsed.name;
    tokenData.userid = keycloak.idTokenParsed.preferred_username;
    tokenData.t24son = keycloak.idTokenParsed.t24son || '';

    // Preferred default role (only used if it matches a user role)
    tokenData.defaultRole = keycloak.idTokenParsed.default_role;

    // Externalised companies for user from token (could be single value, comma separated list or ALL)
    tokenData.CompanyId = keycloak.idTokenParsed.CompanyId ||keycloak.idTokenParsed.companyId || keycloak.idTokenParsed.companyid;

    // See if (federated) roles can be obtained from an alternate location
    let altRoles = findSubObject(keycloak, top["ALTERNATEROLEARRAYLOCATION"]);

    //check if federated roles are already available
    // if (keycloak.roles && keycloak.roles[0]) {
    //   tokenData.role = keycloak.roles.join(',');
    // }
    if (altRoles && altRoles[0]) {
      tokenData.role = altRoles.join(',');
    }
    // If native keycloak roles are present, use them
    else if (keycloak.resourceAccess[KEYCLOAKCLIENT] && keycloak.resourceAccess[KEYCLOAKCLIENT].roles && keycloak.resourceAccess[KEYCLOAKCLIENT].roles[0]) {
      //console.log(keycloak.resourceAccess[KEYCLOAKCLIENT].roles);
      tokenData.role = keycloak.resourceAccess[KEYCLOAKCLIENT].roles.join(',');
    // Else get old style roles from a mapped attribute
    } else {
      if (keycloak.idTokenParsed.role) {
        tokenData.role = keycloak.idTokenParsed.role;
      // Else no roles of any kind - Logout.
      } else {
        tokenData.role = 'Unauthorised';
        sessionDead = true; // we only need one alert before logout
        alert('Your user profile has no assigned roles. You will be logged out.');
        logout();
      }
    }

    // NB: realm level roles are received in keycloak.realmAccess.roles array, but we are not currently interested in these

    //saveTokenData();
    saveKeyCloakTokenData();
    
    // Retain selected lanuage and direction or default if no previous value
    var languageISOCode = localStorage.getItem('latestLanguage');
    var layoutDirection = localStorage.getItem('latestDirection');
    var dateFormat = localStorage.getItem('latestDateFormat');
    var timeFormat = localStorage.getItem('latestTimeFormat');
    var numericFormat = localStorage.getItem('latestNumericFormat');
    var taskBarLocation = localStorage.getItem('latestTaskBarLocation');
    
    if (!languageISOCode) {languageISOCode = top["DEFAULTLANGUAGE"] ||'en'}
    if (!layoutDirection) {layoutDirection = top["DEFAULTDIRECTION"] || 'ltr'}
    if (!dateFormat) {dateFormat = top["DEFAULTDATEFORMAT"] || 'DD/MM/YYYY'}
    if (!timeFormat) {timeFormat = top["DEFAULTTIMEFORMAT"] || 'HH:MM'}
    if (!numericFormat) {numericFormat = top["DEFAULTNUMERICFORMAT"] || 'en'}
    if (!taskBarLocation) {taskBarLocation = top["DEFAULTTASKBARLOCATION"] || CONFIG["TASKBARLOCATION"] ||'hide'}
    top["language"] = languageISOCode;
    top["layout"] = layoutDirection;
    top["dateFormat"] = dateFormat;
    top["timeFormat"] = timeFormat;
    top["numericFormat"] = numericFormat;
    top["theme"] = localStorage.getItem('latestTheme') || '';
    //top["taskBarLocation"] = localStorage.getItem('latestTaskBarLocation') || '';
    top["taskBarLocation"] = taskBarLocation; 

    localStorage.setItem("latestLanguage", languageISOCode);
    localStorage.setItem("latestDirection", layoutDirection);
    localStorage.setItem("latestDateFormat", dateFormat);
    localStorage.setItem("latestTimeFormat", timeFormat);
    localStorage.setItem("latestNumericFormat", numericFormat);
    localStorage.setItem("latestTheme", top["theme"]);
    localStorage.setItem("latestTaskBarLocation", taskBarLocation);

    const topWinDocHtmlElem = top.document.getElementsByTagName("html")[0];
    if (topWinDocHtmlElem) {
      topWinDocHtmlElem.setAttribute("lang",languageISOCode || 'en' );
      if (layoutDirection === "rtl") topWinDocHtmlElem.setAttribute("dir", "rtl");
      else topWinDocHtmlElem.setAttribute("dir", "ltr");
    }
    if (theme == "dark") {
      topWinDocHtmlElem.classList.add("uux-dark")
    } else {
      topWinDocHtmlElem.classList.remove("uux-dark")
    }

    //For workbench
    localStorage.setItem("isUserAuthenticated", "true");
    localStorage.setItem("loggedInUserDetails",
                                                JSON.stringify(  {
                                                  loginName: keycloakUserid,
                                                  firstName: keycloakUsername,
                                                  lastName: "",
                                                  name: keycloakUsername,
                                                  languageISOCode: languageISOCode,
                                                  layoutDirection: layoutDirection,
                                                  dateFormat: dateFormat,
                                                  timeFormat: timeFormat,
                                                  numericFormat: numericFormat,
                                                  taskBarLocation: taskBarLocation
                                                })
    );

    //if (logging) {console.log("Initial token iframe demo:"); console.log(keycloak.token);}
    
    if (logging) {console.log("initKeyCloak complete");}

	  getRoleNames();
    getPermissions(tokenData.role);
    getCustomScript();

    // restart session warning
    if (typeof top["startsessionWarn"] == 'function'){
      top["startsessionWarn"]();
    }

    // Only render workbench once token thread fully complete
    setTimeout(() =>{
      var workbench = document.getElementsByClassName('workbench');
      workbench[0].innerHTML = `<uwc-workbench-app id="uwc-workbench-app" apis="${top["APIS"]}" customisation="${top["CUSTOMISATION"]}"></uwc-workbench-app>`;

      // Finally, get customised (Transact) user info - need upper case userid
      //if (top["CUSTOMISATION"]) {
      if (top["APIS"] == 'IRIS') {
        if (top["LOGINAPIS"] && top["LOGINAPIS"] == 'TBSERVER'){
          getUserCompaniesAndRolesTBSERVER(tokenData.userid);
        } else {
          getUserCompaniesAndRoles(keycloak.idTokenParsed.t24son || tokenData.userid);
        }
      } else {
          // Allow plugins to know the role's company if they need it even though not using transact
          top["transactCompany"] = top["legalentity"]
      }
      getExternalTranslations();

    },500);
    
  }).catch(function(e) {
    console.log('Failed to initialize with Keycloak.');
    console.log(e);
	//location.replace('./login.html');
  });
}


/**
 * Locate a sub-object by key path e.g findSubObject(keycloak, "realmAccess.roles") will give us keycloak.realmAccess.roles
 */
function findSubObject(parentObj, lookupKey) {
  let result = null;
  if (lookupKey) {
    const
      lookupKeyParts = lookupKey.split("."),
      numLookupKeyParts = lookupKeyParts.length;
    if (numLookupKeyParts >= 1) {
      result = parentObj;
      for(let i = 0; i < numLookupKeyParts; i++) {
        if (! (result = result[lookupKeyParts[i]]))
          return null;
      }
    }
  }
  return result;
}


// Dummy class to pretend to access keycloak token without actually accessing keycloak (when in T24 authentication mode)
class dummykc{
	get token() { // access token
		return tokenData.token;
	}
	get refreshToken() { // refresh token
		return tokenData.refreshToken;
	}
	get idTokenParsed() { // parsed access token
		return {name:"", preferred_username:"", default_role:"", role: ""};
	}
	get resourceAccess() { // client roles etc
    let result = {};
    result[KEYCLOAKCLIENT] = {roles:[]} 
		return result;
	}
	init(o){ // initialise/login
		return (new Promise((resolve, reject) => {resolve();})) 
	}
	updateToken(i){ // update access token
		return (new Promise((resolve, reject) => {resolve();})) 
	}
	logout(){ // logout
		if (logging) {console.log('mock keycloak logout');}
    return (new Promise((resolve, reject) => {resolve();}))
	}
	//onTokenExpired - no need to emulate event
}


// Dummy class to pretend to access keycloak token without actually accessing keycloak (when in 'NONE' authentication mode)
class developerkc{
	get token() { // access token
		return tokenData.token || 'NONE';
	}
	get refreshToken() { // refresh token
		return tokenData.refreshToken || 'NONE';
	}
	get idTokenParsed() { // parsed access token
		return {name: tokenData.username || "Inputter", preferred_username: tokenData.userid || "INPUTT", default_role: tokenData.defaultRole || "SUPER.ROLE", role: tokenData.role || "SUPER.ROLE"};
	}
	get resourceAccess() { // client roles etc
    let result = {};
    result[KEYCLOAKCLIENT] = {roles:[tokenData.role || "SUPER.ROLE"]} 
		return result;
	}
	init(o){ // initialise/login
		return (new Promise((resolve, reject) => {resolve();})) 
	}
	updateToken(i){ // update access token
		return (new Promise((resolve, reject) => {resolve();})) 
	}
	logout(){ // logout
		if (logging) {console.log('mock keycloak logout');}
    window.location = 'login.html'
	}
	//onTokenExpired - no need to emulate event
}


function initT24() {
  if (logging) {console.log("initT24");}
  retrieveConfig();

  if (window["AUTHENTICATION"] == 'T24' || window["AUTHENTICATION"] == 'TBSERVER') {
    keycloak = new dummykc;
  } else {
      keycloak = new developerkc;
  }

  top["keycloak"] = keycloak;
  top["saveKeyCloakTokenData"] = saveKeyCloakTokenData;
  top["SESSIONTIMEOUT"] = SESSIONTIMEOUT;

  if (window["AUTHENTICATION"] == 'NONE') {
    getDeveloperToken();
    getRoleNames();
    getPermissions(tokenData.role);
    getUserCompaniesAndRoles(tokenData.userid);
  }

  if (window["AUTHENTICATION"] == 'TBSERVER') {
    getTbServerToken();
  }

  if (window["AUTHENTICATION"] != 'TBSERVER' || window["tbServerToken"]){
    // Render workbench
    var workbench = document.getElementsByClassName('workbench');
    workbench[0].innerHTML = '<uwc-workbench-app id="uwc-workbench-app"></uwc-workbench-app>';  
  }

  // Only continue once rendering complete
  setTimeout(() =>{
  
    try {
  
      // T24 token
      if (window["AUTHENTICATION"] == 'T24') {
        if (getT24Token()){
          tokenData = JSON.parse(sessionStorage.getItem('tokenData'));
          getUserCompaniesAndRoles(tokenData.userid);
        }
      } else if (window["AUTHENTICATION"] == 'TBSERVER') {
        //getTbServerToken();
      } else {
        // getDeveloperToken();
        // getRoleNames();
        // getPermissions(tokenData.role);
        // //tokenData = JSON.parse(sessionStorage.getItem('tokenData'));
        // getUserCompaniesAndRoles(tokenData.userid);
      }

      sessionStorage.setItem('kc_token', tokenData.token);
      sessionStorage.setItem('kc_refreshToken', tokenData.refreshToken);

      keycloakUsername = tokenData.username;
      keycloakUserid = tokenData.userid;

      //saveTokenData();
      saveKeyCloakTokenData();
      
      // Retain selected lanuage and direction or default if no previous value
      var languageISOCode = localStorage.getItem('latestLanguage');
      var layoutDirection = localStorage.getItem('latestDirection');
      var dateFormat = localStorage.getItem('latestDateFormat');
      var timeFormat = localStorage.getItem('latestTimeFormat');
      var numericFormat = localStorage.getItem('latestNumericFormat');
      var taskBarLocation = localStorage.getItem('latestTaskBarLocation');

      if (!languageISOCode) {languageISOCode = top["DEFAULTLANGUAGE"] ||'en'}
      if (!layoutDirection) {layoutDirection = top["DEFAULTDIRECTION"] || 'ltr'}
      if (!dateFormat) {dateFormat = top["DEFAULTDATEFORMAT"] || 'DD/MM/YYYY'}
      if (!timeFormat) {timeFormat = top["DEFAULTTIMEFORMAT"] || 'HH:MM'}
      if (!numericFormat) {numericFormat = top["DEFAULTNUMERICFORMAT"] || 'en'}
      top["language"] = languageISOCode;
      top["layout"] = layoutDirection;
      top["dateFormat"] = dateFormat;
      top["timeFormat"] = timeFormat;
      top["numericFormat"] = numericFormat;
      top["taskBarLocation"] = taskBarLocation;
      
      localStorage.setItem("latestLanguage", languageISOCode);
      localStorage.setItem("latestDirection", layoutDirection);
      localStorage.setItem("latestDateFormat", dateFormat);
      localStorage.setItem("latestTimeFormat", timeFormat);
      localStorage.setItem("latestNumericFormat", numericFormat);
      localStorage.setItem("latestTaskBarLocation", taskBarLocation);
      
      top["theme"] = localStorage.getItem('latestTheme') || '';
      localStorage.setItem("latestTheme", top["theme"]);

      const topWinDocHtmlElem = top.document.getElementsByTagName("html")[0];
      if (topWinDocHtmlElem) {
        topWinDocHtmlElem.setAttribute("lang",languageISOCode || 'en' );
        if (layoutDirection === "rtl") topWinDocHtmlElem.setAttribute("dir", "rtl");
        else topWinDocHtmlElem.setAttribute("dir", "ltr");
      }

      //For workbench
      localStorage.setItem("isUserAuthenticated", "true");
      localStorage.setItem("loggedInUserDetails",
                                                  JSON.stringify(  {
                                                    loginName: keycloakUserid,
                                                    firstName: keycloakUsername,
                                                    lastName: "",
                                                    name: keycloakUsername,
                                                    languageISOCode: languageISOCode,
                                                    layoutDirection: layoutDirection,
                                                    dateFormat: dateFormat,
                                                    timeFormat: timeFormat,
                                                    numericFormat: numericFormat,
                                                    taskBarLocation: taskBarLocation
                                                  })
      );

      if (logging) {console.log("initT24 complete");}


      // restart session warning
      if (typeof top["startsessionWarn"] == 'function'){
        top["startsessionWarn"]();
      }

      
    } catch (e) {
      console.log('Failed to initialize with T24.');
      console.log(e);
      //location.replace('./login.html');
    };

  },1);
}


function requestTokenUpdate(){
  keycloak.updateToken(SESSIONTIMEOUT).then(function() {
    saveKeyCloakTokenData();
  }).catch(function(err) {
    console.log(err);
			if (!sessionDead) {alert('(3) Session expired due to inactivity. You will be logged out.');}
			sessionDead = true; // we only need one alert before logout
			logout();
	});
}
top["requestTokenUpdate"] = requestTokenUpdate;


function retrieveLatestToken(){
  return keycloak.token;
}
top["retrieveLatestToken"] = retrieveLatestToken;


async function logout(){
  if (top["AUTHENTICATION"] == 'T24') {
    logoutT24();
  } else {
    //un-render workbench to ensure page blank ahead of login page showing
    var workbench = document.getElementsByClassName('workbench');
    workbench[0].innerHTML = '';

    localStorage.setItem("isUserAuthenticated", "false");
    localStorage.setItem("loggedInUserDetails",
                                                JSON.stringify(  {
                                                  loginName: "",
                                                  firstName: "",
                                                  lastName: "",
                                                  name: "",
                                                  languageISOCode: "",
                                                })
    );

    localStorage.removeItem('transactAllCompanies');
    localStorage.removeItem('transactUserSignOn');
    localStorage.removeItem('transactUserId');
    localStorage.removeItem('transactUserName');
    localStorage.removeItem('transactUserCompanies');
    localStorage.removeItem('transactUserRoles');
    localStorage.removeItem('transactCompany');
    localStorage.removeItem('transactCompanyName');
    localStorage.removeItem('transactRole');
    localStorage.removeItem('transactRoleName');
  
    sessionStorage.clear();
    if (ADDITIONALLOGOUTURL) {
      //var win = window.open(ADDITIONALLOGOUTURL, '_blank', '');
      try {
        await fetch(ADDITIONALLOGOUTURL, {
          method:'POST',  
        });
      } catch(error) {}
    }
    keycloakLogout();
    //location.replace('./login.html');
  }
}


function logoutT24(){
  //un-render workbench to ensure page blank ahead of login page showing
	var workbench = document.getElementsByClassName('workbench');
	workbench[0].innerHTML = '';

	localStorage.setItem("isUserAuthenticated", "false");
  localStorage.setItem("loggedInUserDetails",
                                                JSON.stringify(  {
                                                  loginName: "",
                                                  firstName: "",
                                                  lastName: "",
                                                  name: "",
                                                  languageISOCode: "",
                                                })
	);

  localStorage.removeItem('transactAllCompanies');
  localStorage.removeItem('transactUserSignOn');
  localStorage.removeItem('transactUserId');
  localStorage.removeItem('transactUserName');
  localStorage.removeItem('transactUserCompanies');
  localStorage.removeItem('transactUserRoles');
  localStorage.removeItem('transactCompany');
  localStorage.removeItem('transactCompanyName');
  localStorage.removeItem('transactRole');
  localStorage.removeItem('transactRoleName');

	sessionStorage.clear();
	location.replace('./Logoff');
}


function keycloakLogout() {
  localStorage.setItem("isUserAuthenticated", "false");
	var logoutOptions = { redirectUri : KEYCLOAKLOGOUTREDIRECT, realm: KEYCLOAKREALM, clientId: KEYCLOAKCLIENT };
	if (keycloak) {
		keycloak.logout(logoutOptions)			
		.then((success) => {
			console.log("logout success ", success );
      if (top["AUTHENTICATION"] == 'TBSERVER'){
        tbServerLogout();
      }
		})
		.catch((error) => {
			console.log("logout error ", error );
		});
	} else {
		location.reload();
	}
}


// clear saved data - e.g. on logout
function clearData(){
	sessionStorage.clear();
	tokenData = modelTokenData;
}


function logoutFromKeyCloak(){
	if (logging){console.log("logout clicked");}
	clearData();
	keycloakLogout();
}

window["KeyCloakLogoutFunction"] = logout; // was logoutFromKeyCloak;
window["requestTokenUpdate"] = requestTokenUpdate;


function getQueryStrings() { 
	var assoc;
	var decode = function (s) { return decodeURIComponent(s.replace(/\+/g, " ")); };
	var queryString = location.search.substring(1); 
	var keyValues = queryString.split('&');
	if (keyValues && keyValues[0]){
		assoc = {};
		for(var i in keyValues) { 	
			var key = keyValues[i].split('=');
			if (key.length > 1) {
        if (key[1]) { // only if the key has a value (don't retain blank items)
				  assoc[decode(key[0])] = decode(key[1]);
        }
			} else {
				assoc['querystring'] = decode(key[0]);
			}
		} 
	}

  // also get any items from the anchor
  var anchor = location.hash.substring(1);
	var keyValues = anchor.split('&');
	if (keyValues && keyValues[0]){
    if (!assoc) {assoc = {};}
		for(var i in keyValues) { 	
			var key = keyValues[i].split('=');
			if (key.length > 1) {
        if (key[1]) { // only if the key has a value (don't retain blank items)
          assoc[decode(key[0])] = decode(key[1]);
        }
			} else {
				assoc['anchor'] = decode(key[0]);
			}
		} 
	}

  return assoc; 
}


function saveQueryString(){
	var qs = getQueryStrings();
	if (logging && qs) { console.log("saveQueryString"); console.log(qs);	}
	if (qs) {
		sessionStorage.setItem('querystring', JSON.stringify(qs));
    // Retain initial querystring in case keycloak replaces it post-login
    if (!(qs.state && qs.session_state && qs.code)) {
		  sessionStorage.setItem('initial_querystring', JSON.stringify(qs));
    }
	}
}


function retrieveQueryString(){
	return sessionStorage.getItem('querystring');
}


function clearQueryString(){
  console.log('clearQueryString');
	return sessionStorage.removeItem('querystring');
}


function showQueryString(){
	var qs = retrieveQueryString();
	var qsElement = document.getElementById('qs');
	if (qs && qsElement) {
		qsElement.innerHTML = qs;
	}
	//var myParam = qs["x"]; 
}

var MYPERMISSIONS = [];
var MYROLEDESC = '';
var MYROLE = '';
var MYTRANSACTROLE = '';
var MYLEGALENTITY = '';
var MYSTARTUP = '';
var MYSTARTUPPARAMETERS = '';
var MYDASHBOARD = '';
var ROLENAMES = '';
var MYMENU = [];
var APPLICABLEROLES = [];

function getPermissions(myrole){
    try {
        MYPERMISSIONS = [];
        MYROLEDESC = 'unknown';
        var myroles = myrole;
        var allmyroles = myroles.split(',');

        // If we have a list of roles, use the preferred default role if we have one, otherwise just use the first/only one
        if (allmyroles && allmyroles[0] && tokenData && tokenData.defaultRole && allmyroles.includes(tokenData.defaultRole)) {
          myrole = tokenData.defaultRole;
        } else { 
          myrole = allmyroles[0]; //just the first role if there are more than one
        }

        // F5 refresh back to latest selected role if valid
        var latestRole = sessionStorage.getItem('latestRole');
        if (latestRole && allmyroles.includes(latestRole)) {
          myrole = latestRole;
        }

        MYROLE = myrole;
        MYTRANSACTROLE = '';
        MYLEGALENTITY = '';
        MYSTARTUP = '';
        MYSTARTUPPARAMETERS = '';
        MYDASHBOARD = '';
        var permissions = [];
        
        if (top["MERGEUSERROLES"]){
          permissions = PERMISSIONS.Roles.filter(PERMISSIONS => allmyroles.includes(PERMISSIONS.RoleId));
          //Now merge all the permissions and list of menus
          for (var i=0;i<permissions.length;i++){
            if (i > 0){
              permissions[0].Permissions = [...permissions[0].Permissions, ...permissions[i].Permissions];
              if (permissions[i].Menus && !permissions[0].Menus.includes(permissions[i].Menus)){
                if (permissions[0].Menus){
                  permissions[0].Menus = permissions[0].Menus + ',' + permissions[i].Menus;
                } else {
                  permissions[0].Menus = permissions[i].Menus;
                }
              }
            }
          }
        } else {
          permissions = PERMISSIONS.Roles.filter(PERMISSIONS => PERMISSIONS.RoleId == myrole);
        }

        var menus = [];
        if (MENUS && MENUS.Menus) {menus = MENUS.Menus.filter(MENUS => permissions[0].Menus.includes(MENUS.MenuId));}
        if (permissions && permissions[0]) {
            
            //Store all permissions lower case
            permissions[0].Permissions = permissions[0].Permissions.map((item)=>{return item.toLowerCase()}); 

            MYROLEDESC = permissions[0].RoleDescription;
            MYTRANSACTROLE = permissions[0].TransactRoleId;
            MYLEGALENTITY = permissions[0].LegalEntity;
            MYSTARTUP = permissions[0].Startup;
            MYSTARTUPPARAMETERS = permissions[0].StartupParameters;
            MYDASHBOARD = permissions[0].Dashboard;
            MYPERMISSIONS = permissions[0].Permissions;
            //MYMENU = permissions[0].Menu;
            //MYMENU = menus[0].Menu;

            MYMENU = [];
            for (var i = 0; i<menus.length;i++){
              MYMENU.push(...menus[i].Menu);
            }
            
            top["mymenu"] = MYMENU;
        } else {
            console.log('Permissions not found for role: ' + myrole);            
        }
        top["role"] = MYROLE;
        top["transactrole"] = MYTRANSACTROLE;
        top["legalentity"] = MYLEGALENTITY;
        top["startupPage"] = MYSTARTUP;
        top["startupParameters"] = MYSTARTUPPARAMETERS;
        top["dashboard"] = MYDASHBOARD;
        top["roledesc"] = MYROLEDESC;
        top["permissions"] = MYPERMISSIONS;

        getXACMLPolicy();
    } catch (e) {
        console.log('Permissions error finding role: ' + myrole);
        console.log(e);
    }
}


/**
 * Check if permission is granted to a particular business operation
 * @param {*} myaction (converted to lower case for testing) 
 * @returns boolean
 */
function isPermissionGranted (myaction){
    if (MYPERMISSIONS && MYPERMISSIONS[0]) {
        if (MYPERMISSIONS.find(action => action == myaction.toLowerCase())) {
            return true;
        } else {
            return false;
        }
    } else {
        return false;
    }
}


/**
 * Get permissions from XACML Policy API
 * @returns 
 */
function getXACMLPolicy(){

  var url = PERMISSIONSURL;
  let tempRole = MYROLE;
  var httpHeader = {};
  if (PERMISSIONSURL){
    // Reading from an API
    //tempRole = 'CustomerServiceRole'; // TODO - remove hardcoded before production
    url = url.replace("{roleid}", tempRole);
    httpHeader={"Authorization":'accesstoken'}; // Ask JSONRequestDispatcher to pass the token
  } else {
    // Reading directly from a file within this web site
    //url = KEYCLOAKREDIRECT + 'mockPermissions/' + MYROLE + '.json';
    url = '';
  }

  if(logging){console.time('API time '+url)}
  if (PERMISSIONSURL){
    return JSONRequestDispatcher.apiGET(url, httpHeader)
    .then((responseJSONObj) => {if(logging){console.timeEnd('API time '+url)}; return responseJSONObj;})
    .then((data) => { 
      if(logging){console.log(data)}; 
      let permission64 = data.configData.data;
      //let permissionText = atob(permission64);
      //let permissionData = JSON.parse(permissionText);
      let permissionText = '';
      let permissionData = null;
      if (typeof permission64 == 'string'){
        if (isBase64(permission64)){
			    permissionText = atob(permission64);
        } else {
          permissionText = permission64;
        }
        permissionData = JSON.parse(permissionText);
			} else {
        permissionData = permission64;
      }
      getXACMLPolicyCallback(permissionData); 
      return data; 
    })
    .catch((err) => { 
      console.log('Generic Config Permissions API failed for role ' + tempRole); 
      //if(logging){console.log(err);}; 
      getXACMLPolicyCallback(null); 
    }); 
  } else {
    if (url) {
      return JSONRequestDispatcher.apiGET(url, httpHeader)
      .then((responseJSONObj) => {if(logging){console.timeEnd('API time '+url)}; return responseJSONObj;})
      .then((data) => { 
        if(logging){console.log(data)}; 
        getXACMLPolicyCallback(data); 
        return data; 
      })
      .catch((err) => { 
        console.log('Permissions API failed for role ' + MYROLE); 
        //if(logging){console.log(err);}; 
        getXACMLPolicyCallback(null); 
      }); 
    }
  }

}


/**
 * inject Javascript
 * @param {*} scriptContent 
 */
function injectScript(scriptContent) {
  var s = document.createElement('script');
  s.text= scriptContent;
  document.body.appendChild(s);
	//document.body.prepend(s);
}


/**
 * Check if string is base 64 encoded
 * @param {*} value 
 * @returns 
 */
const isBase64 = value => /^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=|[A-Za-z0-9+/]{4})$/.test(value);


/**
 * Get custom script
 * @returns javascript
 */
async function getCustomScript(){

  var url = CUSTOMJSURL;
  var httpHeader = {};
  if (CUSTOMJSURL){
    // Reading from an API
    httpHeader={"Authorization":'accesstoken'}; // Ask JSONRequestDispatcher to pass the token
  } else {
    url = '';
  }

  if(logging){console.time('API time '+url)}
  if (CUSTOMJSURL){
    try {
			let data = await JSONRequestDispatcher.apiGET(url, httpHeader);
			if(logging){console.timeEnd('API time '+url)};
			if(logging){console.log(data)}; 
			let script64 = data.configData.data;
			let scriptText = script64;
			if (isBase64(script64)){
			  scriptText = atob(script64);
			}
			if (scriptText){
			  injectScript(scriptText);
			}
		} catch(err) { 
			console.log('TEX Generic Config Custom Script API failed'); 
			//if (logging) {console.log(err);}; 
		}; 
  } 

}


/**
 * Get custom script
 * @returns javascript
 */
async function getExternalTranslations(){

  var url = TRANSLATIONSURL;
  var httpHeader = {};
  if (TRANSLATIONSURL){
    // Reading from an API
    httpHeader={"Authorization":'accesstoken'}; // Ask JSONRequestDispatcher to pass the token
  } else {
    url = '';
  }

  if(logging){console.time('API time '+url)}
  if (TRANSLATIONSURL && !externalTranslations){
    try {
			let data = await JSONRequestDispatcher.apiGET(url, httpHeader);
			if(logging){console.timeEnd('API time '+url)};
			if(logging){console.log(data)}; 
			let translations64 = data?.configData?.data;
			let translationsText = translations64;
			if (translations64 && isBase64(translations64)){
			  translationsText = atob(translations64);
			}
			if (translationsText){
        externalTranslations = JSON.parse(translationsText);
        translations = MergeRecursive(translations, externalTranslations);
        top["translations"] = translations;
        top["top_translations"] = translations;
        var wba = document.getElementById('uwc-workbench-app');
        if (wba && wba.translationsUpdated){
            wba.translationsUpdated();
        }
			}
		} catch(err) { 
			console.log('TEX Generic Config Custom Script API failed'); 
			//if (logging) {console.log(err);}; 
		}; 
  } 

}


/**
 * Merge two json objects - ideal for translations - (does not handle arrays, just nested objects)
 * @param obj1 
 * @param obj2 
 * @returns combined object
 */
function MergeRecursive(obj1, obj2) {
  for (var p in obj2) {
    try {
      // Object in second object - merge sub-objects.
      if ( obj2[p].constructor==Object ) {
        obj1[p] = this.MergeRecursive(obj1[p], obj2[p]);
      } else {
        // If item not present or differs, replace/create it
        if(!obj1[p] || (obj1[p] !== obj2[p])) {
          obj1[p] = obj2[p];
        }
      }  
    } catch(e) {
      // Property not in first object - create it and set its value.
      obj1[p] = obj2[p];
    }
  }
  return obj1;
}


/**
 * Add role permissions received from policy API
 * @param {*} data 
 */
function getXACMLPolicyCallback(data){
  // If we have permission data
  if (data && data.permissions && data.permissions[0]) {
    // if (data.roleId == MYROLE) { // Make sure the expected role is received
      for (var i=0; i<data.permissions.length; i++){
        const thisPermission = data.permissions[i];
        // If this is permission is defined as permitted, add it to this role's permissions
        if (thisPermission.algorithm == 'permit-unless-deny'){
          if (logging) {console.log('Adding permission: ' + thisPermission.permissionId)}
          MYPERMISSIONS.push(thisPermission.permissionId);
        }
      }

      //Store all permissions lower case
      MYPERMISSIONS = MYPERMISSIONS.map((item)=>{return item.toLowerCase()});

      // Update the published permissions
      top["permissions"] = MYPERMISSIONS;
    //} else {
    //  if (logging) {console.log('Permissions received do not match the requested role')}
    //}
  } else {
    if (logging) {console.log('Permissions not found for current role')}
  }
}


function getRoleNames(){
  APPLICABLEROLES = [];
  var goodIndex = 0;

  if (!tokenData || JSON.stringify(tokenData) == '{}') {tokenData = JSON.parse(sessionStorage.getItem('tokenData') || '{}');}

  var myroles = tokenData.role.split(',');
  myroles = myroles.sort();
  for(var i = 0; i<myroles.length;i++){
    var perms = PERMISSIONS.Roles.filter(PERMISSIONS => PERMISSIONS.RoleId == myroles[i])
    if (perms && perms[0]){
      APPLICABLEROLES[goodIndex] = {"roleId":myroles[i], "roleName":perms[0].RoleDescription};
      if (goodIndex==0) {
        ROLENAMES = perms[0].RoleDescription;
      } else {
        ROLENAMES = ROLENAMES + ',' + perms[0].RoleDescription;
      }
      goodIndex++;
    }
  }
  top["roles"] = tokenData.role;
  top["rolenames"] = ROLENAMES;
  top["applicableroles"] = APPLICABLEROLES;
}

function loadPlugin(message) {
  requestTokenUpdate();
  const {plugin, queryString, searchParams, description } = message.detail;
  gotoPlugin(plugin, queryString || {}, searchParams || "", description || "");
}

function gotoPlugin(pluginName, querystringObject={}, searchParams = "", description = ""){
  console.log('querystringObject');
  console.log(querystringObject);
  var wba = document.getElementById('uwc-workbench-app');
  if (wba) {
    sessionStorage.removeItem('page');
    sessionStorage.removeItem('partyId');
    sessionStorage.removeItem('accountId');
    sessionStorage.removeItem('linkedRef');
    sessionStorage.setItem('plugin', pluginName);
    if (querystringObject){
      sessionStorage.setItem('querystring', JSON.stringify(querystringObject));
      sessionStorage.setItem('initial_querystring', JSON.stringify(querystringObject));
      if (querystringObject.page) {
        sessionStorage.setItem('page', querystringObject.page);
      }
    }
    if (usingTaskBar()){
      wba.gotoPlugin(pluginName, querystringObject, searchParams, description);
    } else {
      // Launch a new browser tab instead
      launchBrowserTab(pluginName, querystringObject, searchParams, description)
    }
  }
}

/**
 * Are we using the TEX taskbar?
 */
function usingTaskBar() {
  return localStorage.getItem('latestTaskBarLocation') && (localStorage.getItem('latestTaskBarLocation') != "hide");
}

/**
 * Launch a new browser tab for another plugin (rather than use our own internal tabs)
 */
function launchBrowserTab(pluginName, querystringObject={}, searchParams = "", description = ""){
  let winName = '_blank';
  let parameters = '';
  let currentUrl = window.location.origin+window.location.pathname;
  let pi = currentUrl.indexOf('/plugins/');
  if (pi > 0) { currentUrl = currentUrl.substring(0,pi)}

  let url = `${currentUrl}#plugin=${pluginName}`;
  //append any query string items to url
  for (const obj in querystringObject) {
    if (obj != 'data') {//send data via sessionStorage as it is large
      url = `${url}&${obj}=${querystringObject[obj]}`;
    }
  }

  // Make sure we don't redirect or startup elsewhere
  //sessionStorage.removeItem('initial_querystring');
  querystringObject.plugin = pluginName;
  sessionStorage.setItem('initial_querystring', JSON.stringify(querystringObject));
  sessionStorage.setItem('querystring', JSON.stringify(querystringObject));
  sessionStorage.setItem('searchParams', searchParams);
  if (querystringObject?.data){
    sessionStorage.setItem('drilldown_data', JSON.stringify(querystringObject.data));
  }

  // Open new tab
  window.open(url, winName, parameters).focus();
}


function updateUrl(){
  // Only update the URL if we are allowed to do so
  if (!(window["AUTHENTICATION"] == 'TBSERVER' && !window["tbServerToken"])){
  //if (UPDATEURL) {
    let anchor = '';
    let plugin = sessionStorage.getItem('plugin');
    let page = sessionStorage.getItem('page');
    let partyId = sessionStorage.getItem('partyId');
    let accountId = sessionStorage.getItem('accountId');
    let linkedRef = sessionStorage.getItem('linkedRef');
    let dashboard = sessionStorage.getItem('dashboard') || '';
    let screen = sessionStorage.getItem('screen') || '';
    if (plugin && plugin == 'startup') {plugin = '';}
    if (plugin){anchor ? anchor = `${anchor}&plugin=${plugin}` : anchor = `plugin=${plugin}`}
    if (page){anchor ? anchor = `${anchor}&page=${page}` : anchor = `page=${page}`}
    if (partyId){anchor ? anchor = `${anchor}&partyId=${partyId}` : anchor = `partyId=${partyId}`}
    if (accountId){anchor ? anchor = `${anchor}&accountId=${accountId}` : anchor = `accountId=${accountId}`}
    if (linkedRef){anchor ? anchor = `${anchor}&linkedRef=${linkedRef}` : anchor = `linkedRef=${linkedRef}`}
    if (page=='dashboard' && dashboard){anchor ? anchor = `${anchor}&dashboard=${dashboard}` : anchor = `dashboard=${dashboard}`}
    if (plugin=='transact-explorer' && screen){anchor ? anchor = `${anchor}&screen=${screen}` : anchor = `screen=${screen}`}
    //anchor = `#${anchor}`;
    top["ANCHOR"] = anchor; // for transaction metrics
    if (UPDATEURL) {
      if (anchor != top["previousAnchor"]) {
      top["previousAnchor"] = anchor;
      setTimeout(()=>{
          if (logging) {console.log('New URL anchor');}
          if (logging) {console.log(anchor);}
          let querystring = {plugin:plugin, page:page, partyId:partyId, accountId:accountId, linkedRef:linkedRef};
          //alert(JSON.stringify(querystring));
          //top.location.href=`#${anchor}`;
          //console.log(top.location);
          //location.search = `?${anchor}`;
          //history.pushState({querystring:{plugin:plugin, page:page, partyId:partyId, accountId:accountId, linkedRef:linkedRef}},'',`${location.origin}${location.pathname}?${anchor}`);
          //history.pushState({anchor:anchor},'',`${location.origin}${location.pathname}?${anchor}`);
          if (anchor != top["popping"] || !top["popping"]) {
            //if (!history.state || anchor != history.state.anchor) {
              //console.log('================================================================================pushing', anchor);
              //history.pushState({anchor:anchor, querystring:querystring},'',`.?${anchor}`);
              history.pushState({anchor:anchor, querystring:querystring},'',`#${anchor}`);
              top.postMessage({url: top.location.href})
              top["popping"] = '';
              //top.location.href=`#${anchor}`;
              //console.log(history.state);
            //}
          }
          //history.pushState({anchor:anchor,querystring:querystring},'',`.?${anchor}`);
          //history.pushState({anchor:anchor},'',`${location.href.split('#')[0]}#${anchor}`);
        },1);
      }
    }
  }
}

//window.onpopstate = (event) => {
window.addEventListener("popstate", function(event) {
  if (logging) {console.log('popstate');}
  if (event && event.state) {
    if (logging) {console.log(event);}

    let qs = event.state.querystring;
    qs.back = true;
    if (qs) {
      sessionStorage.setItem('querystring', JSON.stringify(qs));
    }

    //alert(JSON.stringify(qs));
    //alert(event.state.anchor);
    //history.go(1);

    if (logging) {console.log('popping', event.state.anchor);}
    //console.log(history.state);
    top["popping"] = event.state.anchor;
    //top.location.href=`.?${event.state.anchor}`; // just reload the iframe instead
    let contentIframe = document.getElementById('uwc-workbench-app').shadowRoot.getElementById('plugin-content-iframe')
    contentIframe.src = contentIframe.src;

    //alert('about to reload');
    //location.reload();
  }
  else {
    if (logging) {console.log('popping','no state, refer to location.hash');}
    let querystring = window.location.hash.substring(1);
    if (logging) {console.log(querystring);}
    saveQueryString();
    let contentIframe = document.getElementById('uwc-workbench-app').shadowRoot.getElementById('plugin-content-iframe');
    if (contentIframe) {
      contentIframe.src = contentIframe.src;
    }
  }
});

top["getPermissions"] = getPermissions;
top["isPermissionGranted"] = isPermissionGranted;
top["getRoleNames"] = getRoleNames;
top["gotoPlugin"] = gotoPlugin;
top["updateUrl"] = updateUrl;


//test...
//getPermissions('CustomerServiceRole');
//console.log(MYPERMISSIONS);
//console.log(isPermissionGranted('createCustomerServicing'));
//top["getPermissions"]('TraineeRole');
//console.log(MYPERMISSIONS);
//console.log(top["isPermissionGranted"]('createCustomerServicing'));

// setTimeout(function(){
//     // will actually do this once we have a token
//     getRoleNames();
//     getPermissions(tokenData.role);
//     var permList = ''
//     for(var i = 0; i<MYPERMISSIONS.length;i++){
//         permList = permList + MYPERMISSIONS[i]+'\n';
//     }
//     if (MYPERMISSIONS.length <=0){permList = 'No permissions!'}
//     console.log(`
//       PERMISSIONS================
//       Name: ${tokenData.username} 
//       ID:   ${tokenData.userid} 
//       Role ID(s): ${tokenData.role} 
//       Current Role ID: ${MYROLE} 
//       Current Role: ${MYROLEDESC} 
//       Permissions: 
// ${permList} 
//       Menu: 
// ${JSON.stringify(MYMENU)} 
//     `);
//   },1000)


//================================================================================================================================
//PWA

//Progressive Web Application
//See manifest.json, offline.html, service-worker.js, plus index.html extra hidden install button
setTimeout( ()=> {
  const divInstall = document.getElementById('installContainer');
  const butInstall = document.getElementById('butInstall');
  if (divInstall && butInstall) {

    window.addEventListener('beforeinstallprompt', (event) => {
      // Prevent the mini-infobar from appearing on mobile.
      event.preventDefault();
      console.log('👍', 'beforeinstallprompt', event);
      // Stash the event so it can be triggered later.
      window.deferredPrompt = event;
      // Remove the 'hidden' class from the install button container.
      divInstall.classList.toggle('hidden', false);
    });

    butInstall.addEventListener('click', async () => {
      console.log('👍', 'butInstall-clicked');
      const promptEvent = window.deferredPrompt;
      if (!promptEvent) {
        // The deferred prompt isn't available.
        return;
      }
      // Show the install prompt.
      promptEvent.prompt();
      // Log the result
      const result = await promptEvent.userChoice;
      console.log('👍', 'userChoice', result);
      // Reset the deferred prompt variable, since
      // prompt() can only be called once.
      window.deferredPrompt = null;
      // Hide the install button.
      divInstall.classList.toggle('hidden', true);
    });

    window.addEventListener('appinstalled', (event) => {
      console.log('👍', 'appinstalled', event);
      // Clear the deferredPrompt so it can be garbage collected
      window.deferredPrompt = null;
    });

  }

},2000);

try {
  /* Only register a service worker if it's supported */
  if ('serviceWorker' in navigator && !top["CUSTOMISATION"] && !top["APIS"] == 'IRIS') {
    navigator.serviceWorker.register('/service-worker.js');
  }
} catch(e){
  if (logging) {console.log('serviceWorker not available');}
}

/**
 * Warn the page must be served over HTTPS
 * The `beforeinstallprompt` event won't fire if the page is served over HTTP.
 * Installability requires a service worker with a fetch event handler, and
 * if the page isn't served over HTTPS, the service worker won't load.
 */
if (window.location.protocol === 'http:') {
  const requireHTTPS = document.getElementById('requireHTTPS');
  if (requireHTTPS){
    const link = requireHTTPS.querySelector('a');
    if(link) {
      link.href = window.location.href.replace('http://', 'https://');
      requireHTTPS.classList.remove('hidden');
    }
  }
}


//================================================================================================================================
//Session

var sessionEndingWarn = null;
var sessionReminderInterval = null;
var sessionDifferenceSeconds = (sessionExpiry - sessionWarn) / 1000;
var sessionTimeLeft = 0;
////var sessionDead = false;


function startsessionWarn() {
	// called when the page is built or when any server interaction takes place
	clearTimeout(sessionEndingWarn);
	clearInterval(sessionReminderInterval);

	var sessionWarnMS = sessionWarn * 1000;
	var sessionExpiryMS = sessionExpiry * 1000;
	sessionDifferenceSeconds = (sessionExpiryMS - sessionWarnMS) / 1000;
	if (!sessionDead) {
		sessionEndingWarn = setTimeout(function() {
			startWarning();
		}, sessionWarnMS);
	}
	//if (logging) {console.log('Session warning after ' + sessionWarn + ' seconds then logout after ' + sessionExpiry + ' seconds');}
	if (logging) {console.log('Session warning ' + sessionWarn + ' / ' + sessionExpiry + '.');}
	//var popup = document.getElementsByClassName("timeoutpopup");	
	//popup[0].classList.add("hidden");
}


top["startsessionWarn"] = startsessionWarn;


function startWarning() {
	sessionTimeLeft = sessionDifferenceSeconds;

	//if page is visible, show countdown
	if (isBrowserTabVisible()) {
		//$('.sessionTimeLeft').html(formatMinSec(sessionTimeLeft));
		var t = document.getElementsByClassName("sessionTimeLeft");	
		t[0].innerHTML=formatMinSec(sessionTimeLeft);

		//$('.timeoutpopup').removeClass('hidden');
		var popup = document.getElementsByClassName("timeoutpopupwrapper");	
		popup[0].classList.remove("hidden");
		var popup = document.getElementsByClassName("timeoutoverlay");	
		popup[0].classList.remove("hidden");
		var popup = document.getElementsByClassName("timeoutcenter");	
		popup[0].classList.remove("hidden");
		var popup = document.getElementsByClassName("timeoutpopup");	
		popup[0].classList.remove("hidden");

		sessionReminderInterval = setInterval(function () {reminder()}, 1000);

	} else {
		//page is not visible so logoff because intervals and timeouts slow down when page not visible
		initiateLogoff();
	}
}


function formatMinSec(secs) {
	var minsec = secs;
	var mins = 0;
	if (secs < 60) {
		minsec = "" + secs + " seconds";
	} else {
		remsecs = secs % 60;
		mins = parseInt((secs - remsecs) / 60);
		if (mins == 1) {
			if (remsecs == 1) {
				minsec = "" + mins + " min " + remsecs + " sec";
			} else {
				minsec = "" + mins + " min " + remsecs + " secs";
			}
		} else {
			if (remsecs == 1) {
				minsec = "" + mins + " mins " + remsecs + " sec";
			} else {
				minsec = "" + mins + " mins " + remsecs + " secs";
			}
		}
	}
	return minsec;
}


function reminder() {
	sessionTimeLeft = sessionTimeLeft - 1;
	if (sessionTimeLeft <=0) {	sessionTimeLeft = 0; initiateLogoff(); clearInterval(sessionReminderInterval);}
	//$('.sessionTimeLeft').html(formatMinSec(sessionTimeLeft));
	var t = document.getElementsByClassName("sessionTimeLeft");	
	t[0].innerHTML=formatMinSec(sessionTimeLeft);
}


function keepalive() {
	//$('.timeoutpopup').addClass('hide');
	var popup = document.getElementsByClassName("timeoutpopup");	
	popup[0].classList.add("hidden");
	var popup = document.getElementsByClassName("timeoutoverlay");	
	popup[0].classList.add("hidden");
	var popup = document.getElementsByClassName("timeoutcenter");	
	popup[0].classList.add("hidden");
	var popup = document.getElementsByClassName("timeoutpopupwrapper");	
	popup[0].classList.add("hidden");

	//startsessionWarn();
  var oldtoken = keycloak.token;
	keycloak.updateToken(SESSIONTIMEOUT).then(function(refreshed) {
		if (refreshed) {
      if (keycloak.token != oldtoken) {
        console.log('keepalive updated token');
      } else {
        console.log('keepalive token unchanged');
      }
      saveKeyCloakTokenData();

			if (logging) {console.log('keep-alive: Token was successfully refreshed');}
		} else {
			if (logging) {console.log('keep-alive: Token was still valid');}
		}
	}).catch(function() {
		alert('Failed to refresh the token, or the session has expired. You will need to re-login.');
	});   	
}


function initiateLogoff() {
	sessionDead = true;
	logout();
	//if ($('.SSO_TOKEN_NAME').val()) {
	//	window.location = 'Logoff';
	//} else {
	//	sessionDead = true;
	//	$('.CSUA_LOGOFF').trigger('click');
	//}
}


function isBrowserTabVisible(listener){
	let self = this
	const browserProps = {
	  hidden: "visibilitychange",
	  msHidden: "msvisibilitychange",
	  webkitHidden: "webkitvisibilitychange",
	  mozHidden: "mozvisibilitychange",
	}
	for (item in browserProps) {
	  if (item in document) {
		eventKey = browserProps[item]
		break
	  }
	}
  
	// optional listener/callback function for when visibility changes
	if (listener) {
	  if (!self._init && !(typeof document.addEventListener === "undefined")) {
		document.addEventListener(eventKey, listener)
		self._init = true
		listener()
	  } 
	}
	return  !document[item] 
}


/**
 * Check if OS is in dark mode
 * @returns Boolean
 */
function isOsDark(){
  return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
}


/**
 * onerror handler for javascript errors to log them via the API gateway
 */
onerror = (msg, source, lineno, colno, error) => {
	try {
		var user=JSON.parse(localStorage.getItem('loggedInUserDetails')).loginName;
		//console.log(error);
		if (LOGURL) {
			//asyncGetAPI(0, 0, url, '', onErrorCallback, false, false);
      var url = LOGURL + "?user=" + user + "&msg=" + encodeURIComponent(msg) + '&src=' + encodeURIComponent(source) + "&line=" + lineno  + "&col=" + colno;
      console.log(url);
      var httpHeader = {};
      if(logging){console.time('API time '+url)}
      return JSONRequestDispatcher.apiGET(url, httpHeader)
        .then((responseJSONObj) => {if(logging){console.timeEnd('API time '+url)}; return responseJSONObj;})
        .then((data) => { if(logging){console.log(data)}; onErrorCallback(data); return data; })
        .catch((err) => { console.log('Caught API error:'); console.log(err); onErrorCallback({}); }); 
    }
	} catch(e){
		console.log("Error in 'onerror' handler.");
		console.log(e);
	}
};


/**
 * acknowledge logging of a client side error with the API gateway
 * @param {*} tabInstance 
 * @param {*} contentInstance 
 * @param {*} data 
 */
function onErrorCallback(data){
	console.log('Error logged with API Gateway');
	console.log(data);
}