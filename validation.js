/**
 * The Royal Dine - Shared Form Validation
 * Lightweight, dependency-free validation used by every form on the site.
 *
 * Usage (inside a page script):
 *   RDValidation.setup(form, {
 *       fieldId: { label: "Full name", required: true, type: "name" },
 *       email:   { label: "Email", type: "email" },
 *       confirm: { label: "Confirm password", required: true, match: "password" }
 *   });
 *
 *   form.addEventListener("submit", function (e) {
 *       e.preventDefault();
 *       if (!RDValidation.validate(form)) return;
 *       // ...submit logic
 *   });
 *
 * validate() returns true only when every configured field is valid.
 * Full error details are available in RDValidation.lastResult.
 *
 * Supported field options:
 *   label          Human readable field name used in messages.
 *   required       Field must not be empty (checkbox must be checked).
 *   type           "name" | "email" | "phone" | "password" | "date" | "number" | "text"
 *   minLength      Minimum character count.
 *   maxLength      Maximum character count.
 *   min / max      Numeric bounds for type "number".
 *   match          ID of another field that must have the same value.
 *   pattern        Custom RegExp the value must satisfy.
 *   validator      function (value, form, control) -> true | false | "error message"
 *   message        Custom message for format errors.
 *   requiredMessage Custom message shown when the field is empty.
 *   noPast         Set to false to allow past dates (defaults to true).
 */
(function (global) {
    "use strict";

    if (global.RDValidation) return;

    var STYLE_ID = "rd-validation-styles";
    var registry = new WeakMap();
    var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[A-Za-z]{2,}$/;
    var NAME_RE;

    try {
        NAME_RE = new RegExp("^[\\p{L}][\\p{L}\\s.'-]*$", "u");
    } catch (err) {
        NAME_RE = /^[A-Za-z][A-Za-z\s.'-]*$/;
    }

    // ------------------------------------------------------------------
    // Styles (injected once so every page gets identical inline errors)
    // ------------------------------------------------------------------
    function injectStyles() {
        if (document.getElementById(STYLE_ID)) return;

        var style = document.createElement("style");
        style.id = STYLE_ID;
        style.textContent = [
            ".rd-error-message{display:none;color:#dc3545;font-size:.76rem;margin-top:5px;line-height:1.35;font-weight:500;}",
            ".form-group.has-error>.rd-error-message,",
            ".quick-field.has-error>.rd-error-message,",
            ".terms-wrap.has-error>.rd-error-message{display:block;}",
            ".terms-wrap{flex-wrap:wrap;}",
            ".terms-wrap>.rd-error-message{flex-basis:100%;}",
            ".form-group.has-error input,",
            ".form-group.has-error select,",
            ".form-group.has-error textarea,",
            ".quick-field.has-error input,",
            ".quick-field.has-error select,",
            ".terms-wrap.has-error input[type=\"checkbox\"],",
            "input.rd-invalid,select.rd-invalid,textarea.rd-invalid{border-color:#dc3545;box-shadow:0 0 0 2px rgba(220,53,69,.12);}"
        ].join("\n");

        (document.head || document.documentElement).appendChild(style);
    }

    if (document.head) {
        injectStyles();
    } else {
        document.addEventListener("DOMContentLoaded", injectStyles);
    }

    // ------------------------------------------------------------------
    // Small helpers
    // ------------------------------------------------------------------
    function escapeHtml(value) {
        return String(value)
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#39;");
    }

    function normalizePhone(value) {
        var digits = String(value == null ? "" : value).replace(/\D/g, "");
        if (digits.length === 12 && digits.indexOf("91") === 0) digits = digits.slice(2);
        if (digits.length === 11 && digits.charAt(0) === "0") digits = digits.slice(1);
        return digits;
    }

    function isEmail(value) {
        var text = String(value == null ? "" : value).trim();
        return text.length <= 254 && EMAIL_RE.test(text);
    }

    function isPhone(value) {
        return /^[6-9]\d{9}$/.test(normalizePhone(value));
    }

    function parseDateOnly(value) {
        var match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(value == null ? "" : value));
        if (!match) return null;

        var year = Number(match[1]);
        var month = Number(match[2]);
        var day = Number(match[3]);
        var date = new Date(year, month - 1, day);

        if (
            date.getFullYear() !== year ||
            date.getMonth() !== month - 1 ||
            date.getDate() !== day
        ) {
            return null;
        }

        return date;
    }

    function isPastDate(value) {
        var date = parseDateOnly(value);
        if (!date) return false;

        var today = new Date();
        today.setHours(0, 0, 0, 0);
        return date.getTime() < today.getTime();
    }

    function prettyLabel(key) {
        var cleaned = String(key)
            .replace(/^(cust|reg|prof|quick|c)/i, "")
            .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
            .replace(/[_-]+/g, " ")
            .trim();

        return cleaned ? cleaned.charAt(0).toUpperCase() + cleaned.slice(1) : "This field";
    }

    function findControl(form, key) {
        if (!form || key == null) return null;
        if (typeof key !== "string") return key;

        var escaped = global.CSS && global.CSS.escape
            ? global.CSS.escape(key)
            : key.replace(/[^a-zA-Z0-9_-]/g, "\\$&");

        var control = form.querySelector("#" + escaped);
        if (control) return control;

        return form.querySelector('[name="' + key.replace(/"/g, '\\"') + '"]');
    }

    function readValue(form, key, control) {
        if (!control) return "";
        if (control.type === "radio") {
            var checked = form.querySelector('input[name="' + control.name + '"]:checked');
            return checked ? checked.value : "";
        }
        if (control.type === "checkbox") return !!control.checked;
        return control.value;
    }

    function getGroup(control) {
        return (
            control.closest(".form-group, .quick-field, .terms-wrap") ||
            control.parentElement ||
            control
        );
    }

    function getMessageElement(form, key, group) {
        var message = group.querySelector(".error-message, .error-msg");
        if (message) return message;

        message = group.querySelector(".rd-error-message");
        if (!message) {
            message = document.createElement("small");
            message.className = "rd-error-message";
            message.id = "rd-error-" + String(key).replace(/[^a-zA-Z0-9_-]/g, "-");
            message.setAttribute("role", "alert");
            group.appendChild(message);
        }
        return message;
    }

    function applyError(form, key, control, messageText) {
        var group = getGroup(control);
        var messageEl = getMessageElement(form, key, group);

        group.classList.add("has-error");
        control.classList.add("rd-invalid");
        control.setAttribute("aria-invalid", "true");

        if (messageEl.classList.contains("error-message")) {
            messageEl.innerHTML =
                '<i class="fa-solid fa-circle-exclamation"></i> ' + escapeHtml(messageText);
        } else {
            messageEl.textContent = messageText;
        }

        if (!messageEl.hasAttribute("role")) {
            messageEl.setAttribute("role", "alert");
        }

        if (messageEl.id && !control.getAttribute("aria-describedby")) {
            control.setAttribute("aria-describedby", messageEl.id);
        }
    }

    function applyClear(form, key, control) {
        var group = getGroup(control);
        group.classList.remove("has-error");
        control.classList.remove("rd-invalid");
        control.removeAttribute("aria-invalid");

        var messageEl = group.querySelector(".rd-error-message");
        if (messageEl) messageEl.textContent = "";
    }

    // ------------------------------------------------------------------
    // Validation rules
    // ------------------------------------------------------------------
    function messageFor(def, label, type) {
        if (def.message) return def.message;

        switch (type) {
            case "name":
                return label + " must be at least 2 letters and contain only letters, spaces, dots, hyphens or apostrophes.";
            case "email":
                return "Enter a valid email address (e.g. name@example.com).";
            case "phone":
                return "Enter a valid 10-digit mobile number starting with 6, 7, 8 or 9.";
            case "password":
                return label + " must be at least " + (def.minLength || 6) + " characters.";
            case "date":
                return "Please select a valid date.";
            case "number":
                return "Enter a valid " + label.toLowerCase() + ".";
            default:
                return label + " is required.";
        }
    }

    function checkField(form, key, def) {
        var control = findControl(form, key);
        if (!control) return null;

        var label = def.label || prettyLabel(key);
        var type = def.type || "text";
        var value = readValue(form, key, control);
        var isEmpty = control.type === "checkbox"
            ? !control.checked
            : String(value == null ? "" : value).trim() === "";

        if (isEmpty) {
            return def.required
                ? (def.requiredMessage || messageFor(def, label, type))
                : null;
        }

        var text = String(value).trim();

        if (type === "name") {
            if (text.length < 2 || text.length > 60 || !NAME_RE.test(text)) {
                return messageFor(def, label, type);
            }
        } else if (type === "email") {
            if (!isEmail(text)) return messageFor(def, label, type);
        } else if (type === "phone") {
            if (!isPhone(text)) return messageFor(def, label, type);
        } else if (type === "password") {
            var minLength = def.minLength || 6;
            if (text.length < minLength || text.length > (def.maxLength || 64)) {
                return messageFor(def, label, type);
            }
        } else if (type === "date") {
            if (!parseDateOnly(text)) return messageFor(def, label, type);
            if (def.noPast !== false && isPastDate(text)) {
                return def.pastMessage || (label + " cannot be in the past.");
            }
        } else if (type === "number") {
            var numeric = Number(text);
            if (!isFinite(numeric)) return messageFor(def, label, type);
            if (def.min != null && numeric < def.min) return def.message || (label + " is too small.");
            if (def.max != null && numeric > def.max) return def.message || (label + " is too large.");
        }

        if (def.minLength && type !== "password" && text.length < def.minLength) {
            return def.message || (label + " must be at least " + def.minLength + " characters.");
        }

        if (def.maxLength && type !== "password" && text.length > def.maxLength) {
            return def.message || (label + " must be no more than " + def.maxLength + " characters.");
        }

        if (def.pattern && !def.pattern.test(text)) {
            return def.message || ("Please enter a valid " + label.toLowerCase() + ".");
        }

        if (def.match) {
            var otherControl = findControl(form, def.match);
            var otherValue = otherControl
                ? String(readValue(form, def.match, otherControl)).trim()
                : "";
            if (text !== otherValue) {
                return def.message || (label + " does not match.");
            }
        }

        if (typeof def.validator === "function") {
            var result = def.validator(text, form, control);
            if (result === false) {
                return def.message || ("Please enter a valid " + label.toLowerCase() + ".");
            }
            if (typeof result === "string" && result) return result;
        }

        return null;
    }

    function validateField(form, key, options) {
        var config = registry.get(form);
        if (!config || !config.fields[key]) return true;

        var def = config.fields[key];
        var control = findControl(form, key);
        if (!control) return true;

        var error = checkField(form, key, def);
        if (error) {
            applyError(form, key, control, error);
            if (options && options.focus) {
                try { control.focus(); } catch (err) { /* ignore */ }
            }
            return false;
        }

        applyClear(form, key, control);
        return true;
    }

    function validate(form, options) {
        var config = registry.get(form);
        var result = {
            valid: true,
            errors: {},
            values: {},
            firstInvalid: null
        };

        if (!config) return result;

        Object.keys(config.fields).forEach(function (key) {
            var def = config.fields[key];
            var control = findControl(form, key);
            if (!control) return;

            var error = checkField(form, key, def);
            result.values[key] = readValue(form, key, control);

            if (error) {
                result.valid = false;
                result.errors[key] = error;
                applyError(form, key, control, error);

                if (!result.firstInvalid) result.firstInvalid = control;
            } else {
                applyClear(form, key, control);
            }
        });

        if (!result.valid && result.firstInvalid && (!options || options.focus !== false)) {
            try {
                result.firstInvalid.focus({ preventScroll: false });
            } catch (err) {
                result.firstInvalid.focus();
            }
        }

        if (config.onValidate) config.onValidate(result);
        api.lastResult = result;
        return result.valid;
    }

    function setup(form, fields, options) {
        if (!form || !fields) return api;

        form.setAttribute("novalidate", "novalidate");

        var config = {
            fields: {},
            onValidate: options && options.onValidate
        };

        Object.keys(fields).forEach(function (key) {
            var def = fields[key];
            config.fields[key] = typeof def === "string"
                ? { type: def, required: true }
                : Object.assign({}, def);

            if (config.fields[key].required === undefined) {
                config.fields[key].required = false;
            }
        });

        registry.set(form, config);

        Object.keys(config.fields).forEach(function (key) {
            var control = findControl(form, key);
            if (!control) return;

            var def = config.fields[key];
            var liveEvent = (
                control.tagName === "SELECT" ||
                control.type === "checkbox" ||
                control.type === "radio" ||
                control.type === "date"
            ) ? "change" : "input";

            // Show the message as soon as the user leaves the field.
            control.addEventListener("blur", function () {
                var error = checkField(form, key, def);
                if (error) {
                    applyError(form, key, control, error);
                } else {
                    applyClear(form, key, control);
                }
            });

            // Once a field is marked invalid, clear/update it while typing.
            control.addEventListener(liveEvent, function () {
                var group = getGroup(control);
                if (!group.classList.contains("has-error")) return;

                var error = checkField(form, key, def);
                if (error) {
                    applyError(form, key, control, error);
                } else {
                    applyClear(form, key, control);
                }

                // Keep "confirm password" style fields in sync.
                Object.keys(config.fields).forEach(function (otherKey) {
                    var otherDef = config.fields[otherKey];
                    if (otherDef.match !== key) return;

                    var otherControl = findControl(form, otherKey);
                    if (!otherControl) return;
                    if (!getGroup(otherControl).classList.contains("has-error")) return;

                    var otherError = checkField(form, otherKey, otherDef);
                    if (otherError) {
                        applyError(form, otherKey, otherControl, otherError);
                    } else {
                        applyClear(form, otherKey, otherControl);
                    }
                });
            });
        });

        form.addEventListener("reset", function () {
            Object.keys(config.fields).forEach(function (key) {
                var control = findControl(form, key);
                if (control) applyClear(form, key, control);
            });
        });

        return api;
    }

    function showError(form, key, messageText) {
        var control = findControl(form, key);
        if (!control) return;

        var fieldKey = typeof key === "string" ? key : (control.id || control.name || "field");
        applyError(form, fieldKey, control, messageText);
    }

    function clearError(form, key) {
        var control = findControl(form, key);
        if (!control) return;
        applyClear(form, typeof key === "string" ? key : (control.id || control.name || "field"), control);
    }

    var api = {
        lastResult: null,
        setup: setup,
        validate: validate,
        validateField: validateField,
        showError: showError,
        clearError: clearError,
        isEmail: isEmail,
        isPhone: isPhone,
        isValidEmail: isEmail,
        isValidPhone: isPhone,
        normalizePhone: normalizePhone,
        isPastDate: isPastDate,
        parseDateOnly: parseDateOnly
    };

    global.RDValidation = api;
})(window);
