/**
 * Universal Form Validation System with Toaster
 * Just add 'required' attribute to any input to enable validation
 */

(function ($) {
    'use strict';

    // Toaster functionality
    const Toaster = {
        show: function (message, type = 'error') {
            const toast = $(`
                <div class="custom-toast toast-${type}">
                    <div class="toast-icon">
                        ${this.getIcon(type)}
                    </div>
                    <div class="toast-content">
                        <div class="toast-title">${this.getTitle(type)}</div>
                        <div class="toast-message">${message}</div>
                    </div>
                    <button class="toast-close">&times;</button>
                </div>
            `);

            // Remove existing toasts
            $('.custom-toast').remove();

            // Add to body
            $('body').append(toast);

            // Animate in
            setTimeout(() => toast.addClass('show'), 10);

            // Auto remove after 4 seconds
            setTimeout(() => {
                toast.removeClass('show');
                setTimeout(() => toast.remove(), 300);
            }, 4000);

            // Close button
            toast.find('.toast-close').on('click', function () {
                toast.removeClass('show');
                setTimeout(() => toast.remove(), 300);
            });
        },

        getIcon: function (type) {
            const icons = {
                error: '<i class="bi bi-x-circle-fill"></i>',
                success: '<i class="bi bi-check-circle-fill"></i>',
                warning: '<i class="bi bi-exclamation-triangle-fill"></i>',
                info: '<i class="bi bi-info-circle-fill"></i>'
            };
            return icons[type] || icons.error;
        },

        getTitle: function (type) {
            const titles = {
                error: 'Error',
                success: 'Success',
                warning: 'Warning',
                info: 'Information'
            };
            return titles[type] || titles.error;
        }
    };

    // Validation rules
    const ValidationRules = {
        email: {
            pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
            message: 'Please enter a valid email address'
        },
        password: {
            minLength: 6,
            message: 'Password must be at least 6 characters long'
        },
        number: {
            pattern: /^-?\d*\.?\d+$/,
            message: 'Please enter a valid number'
        },
        tel: {
            pattern: /^[\d\s\-\+\(\)]+$/,
            message: 'Please enter a valid phone number'
        },
        url: {
            pattern: /^(https?:\/\/)?([\da-z\.-]+)\.([a-z\.]{2,6})([\/\w \.-]*)*\/?$/,
            message: 'Please enter a valid URL'
        }
    };

    // Field validator
    function validateField($field) {
        const fieldType = $field.attr('type') || $field.prop('tagName').toLowerCase();
        const value = $field.val().trim();
        const fieldName = $field.attr('name') || $field.attr('id') || 'This field';
        const label = $field.closest('.mb-3, .form-group').find('label').text().replace('*', '').trim() || fieldName;

        // Check if required
        if ($field.prop('required')) {
            if (!value) {
                return {
                    valid: false,
                    message: `${label} is required`
                };
            }

            // Check minimum length
            const minLength = $field.attr('minlength');
            if (minLength && value.length < parseInt(minLength)) {
                return {
                    valid: false,
                    message: `${label} must be at least ${minLength} characters`
                };
            }

            // Check maximum length
            const maxLength = $field.attr('maxlength');
            if (maxLength && value.length > parseInt(maxLength)) {
                return {
                    valid: false,
                    message: `${label} must not exceed ${maxLength} characters`
                };
            }

            // Type-specific validations
            if (fieldType === 'email' && !ValidationRules.email.pattern.test(value)) {
                return {
                    valid: false,
                    message: ValidationRules.email.message
                };
            }

            if (fieldType === 'password' && value.length < ValidationRules.password.minLength) {
                return {
                    valid: false,
                    message: ValidationRules.password.message
                };
            }

            if (fieldType === 'number' && !ValidationRules.number.pattern.test(value)) {
                return {
                    valid: false,
                    message: ValidationRules.number.message
                };
            }

            if (fieldType === 'tel' && !ValidationRules.tel.pattern.test(value)) {
                return {
                    valid: false,
                    message: ValidationRules.tel.message
                };
            }

            if (fieldType === 'url' && !ValidationRules.url.pattern.test(value)) {
                return {
                    valid: false,
                    message: ValidationRules.url.message
                };
            }

            // Dropdown/Select validation
            if (fieldType === 'select' && (!value || value === '' || value === 'Choose...')) {
                return {
                    valid: false,
                    message: `Please select a ${label.toLowerCase()}`
                };
            }

            // File validation
            if (fieldType === 'file') {
                const files = $field[0].files;
                if (files.length === 0) {
                    return {
                        valid: false,
                        message: `Please upload a file for ${label}`
                    };
                }

                // Check file size (max 5MB)
                const maxSize = 5 * 1024 * 1024; // 5MB
                if (files[0].size > maxSize) {
                    return {
                        valid: false,
                        message: 'File size must not exceed 5MB'
                    };
                }

                // Check file type if accept attribute is present
                const acceptAttr = $field.attr('accept');
                if (acceptAttr) {
                    const acceptedTypes = acceptAttr.split(',').map(t => t.trim());
                    const fileType = files[0].type;
                    const fileExt = '.' + files[0].name.split('.').pop().toLowerCase();

                    const isValid = acceptedTypes.some(type => {
                        if (type.startsWith('.')) {
                            return fileExt === type;
                        }
                        return fileType.match(type.replace('*', '.*'));
                    });

                    if (!isValid) {
                        return {
                            valid: false,
                            message: 'Invalid file type. Please upload a valid file.'
                        };
                    }
                }
            }

            // Custom pattern validation
            const pattern = $field.attr('pattern');
            if (pattern && !new RegExp(pattern).test(value)) {
                const title = $field.attr('title');
                return {
                    valid: false,
                    message: title || `${label} format is invalid`
                };
            }
        }

        return { valid: true };
    }

    // Show/hide error state
    function showError($field, message) {
        $field.addClass('is-invalid').removeClass('is-valid');
        
        let $feedback = $field.siblings('.invalid-feedback');
        if ($feedback.length === 0) {
            $feedback = $('<div class="invalid-feedback"></div>');
            $field.after($feedback);
        }
        $feedback.text(message).show();
    }

    function showSuccess($field) {
        $field.addClass('is-valid').removeClass('is-invalid');
        $field.siblings('.invalid-feedback').hide();
    }

    function clearValidation($field) {
        $field.removeClass('is-valid is-invalid');
        $field.siblings('.invalid-feedback').hide();
    }

    // Add asterisk to required field labels
    function markRequiredFields($form) {
        $form.find('[required]').each(function () {
            const $field = $(this);
            const $label = $field.closest('.mb-3, .form-group').find('label');
            
            if ($label.length && !$label.find('.required-star').length) {
                $label.append(' <span class="required-star">*</span>');
            }
        });
    }

    // Initialize validation on form
    function initFormValidation($form) {
        // Mark required fields
        markRequiredFields($form);

        // Real-time validation on blur
        $form.on('blur', 'input, select, textarea', function () {
            const $field = $(this);
            if ($field.prop('required') || $field.val()) {
                const result = validateField($field);
                if (!result.valid) {
                    showError($field, result.message);
                } else if ($field.val()) {
                    showSuccess($field);
                }
            }
        });

        // Clear validation on focus
        $form.on('focus', 'input, select, textarea', function () {
            clearValidation($(this));
        });

        // Real-time validation for selects
        $form.on('change', 'select', function () {
            const $field = $(this);
            if ($field.prop('required')) {
                const result = validateField($field);
                if (!result.valid) {
                    showError($field, result.message);
                } else {
                    showSuccess($field);
                }
            }
        });

        // File input change handler
        $form.on('change', 'input[type="file"]', function () {
            const $field = $(this);
            if ($field.prop('required')) {
                const result = validateField($field);
                if (!result.valid) {
                    showError($field, result.message);
                } else {
                    showSuccess($field);
                }
            }
        });

        // Form submit handler
        $form.on('submit', function (e) {
            e.preventDefault();
            
            let isValid = true;
            let firstInvalidField = null;
            const errors = [];

            // Validate all required fields
            $form.find('[required]').each(function () {
                const $field = $(this);
                const result = validateField($field);

                if (!result.valid) {
                    isValid = false;
                    showError($field, result.message);
                    errors.push(result.message);
                    
                    if (!firstInvalidField) {
                        firstInvalidField = $field;
                    }
                } else {
                    showSuccess($field);
                }
            });

            if (!isValid) {
                // Show first error in toaster
                Toaster.show(errors[0], 'error');
                
                // Scroll to first invalid field
                if (firstInvalidField) {
                    $('html, body').animate({
                        scrollTop: firstInvalidField.offset().top - 100
                    }, 500);
                    firstInvalidField.focus();
                }
                
                return false;
            }

            // If valid, show success message
            Toaster.show('Form submitted successfully!', 'success');
            
            // You can add your AJAX submission here
            // Example:
            // $.ajax({
            //     url: $form.attr('action'),
            //     method: $form.attr('method') || 'POST',
            //     data: $form.serialize(),
            //     success: function(response) {
            //         Toaster.show('Data saved successfully!', 'success');
            //         $form[0].reset();
            //         $form.find('.is-valid').removeClass('is-valid');
            //     },
            //     error: function() {
            //         Toaster.show('An error occurred. Please try again.', 'error');
            //     }
            // });

            return false;
        });
    }

    // Auto-initialize all forms with class 'needs-validation'
    $(document).ready(function () {
        $('.needs-validation').each(function () {
            initFormValidation($(this));
        });
    });

    // Expose to global scope
    window.FormValidator = {
        init: initFormValidation,
        validate: validateField,
        showError: showError,
        showSuccess: showSuccess,
        clearValidation: clearValidation,
        toast: Toaster
    };

})(jQuery);