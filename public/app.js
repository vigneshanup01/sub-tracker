const state = {
    mode: 'signin',
    token: localStorage.getItem('subTrackerToken'),
    user: null,
    subscriptions: [],
};

const $ = (selector) => document.querySelector(selector);

const elements = {
    authView: $('#authView'),
    appView: $('#appView'),
    signoutButton: $('#signoutButton'),
    authForm: $('#authForm'),
    authButton: $('#authButton'),
    authMessage: $('#authMessage'),
    signinTab: $('#signinTab'),
    signupTab: $('#signupTab'),
    nameField: $('#nameField'),
    nameInput: $('#nameInput'),
    emailInput: $('#emailInput'),
    passwordInput: $('#passwordInput'),
    subscriptionForm: $('#subscriptionForm'),
    subscriptionId: $('#subscriptionId'),
    formTitle: $('#formTitle'),
    formMessage: $('#formMessage'),
    saveButton: $('#saveButton'),
    resetFormButton: $('#resetFormButton'),
    statusFilter: $('#statusFilter'),
    subscriptionList: $('#subscriptionList'),
    monthlySpend: $('#monthlySpend'),
    activeCount: $('#activeCount'),
    nextRenewal: $('#nextRenewal'),
    welcomeText: $('#welcomeText'),
};

const fields = {
    name: $('#subName'),
    price: $('#subPrice'),
    currency: $('#subCurrency'),
    frequency: $('#subFrequency'),
    category: $('#subCategory'),
    paymentMethod: $('#subPayment'),
    startDate: $('#subStart'),
    renewalDate: $('#subRenewal'),
    status: $('#subStatus'),
};

const today = () => new Date().toISOString().slice(0, 10);

const toInputDate = (value) => {
    if (!value) return '';
    return new Date(value).toISOString().slice(0, 10);
};

const formatDate = (value) => {
    if (!value) return 'No date';
    return new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric', year: 'numeric' }).format(new Date(value));
};

const formatMoney = (amount, currency = 'USD') => new Intl.NumberFormat(undefined, {
    style: 'currency',
    currency,
    maximumFractionDigits: 2,
}).format(amount || 0);

const monthlyValue = (subscription) => {
    const price = Number(subscription.price || 0);
    const factors = {
        Daily: 30,
        Weekly: 52 / 12,
        Monthly: 1,
        Yearly: 1 / 12,
    };

    return price * (factors[subscription.frequency] || 1);
};

const setMessage = (element, message = '', isError = false) => {
    element.textContent = message;
    element.classList.toggle('error', isError);
};

const api = async (path, options = {}) => {
    const response = await fetch(path, {
        ...options,
        headers: {
            'Content-Type': 'application/json',
            ...(state.token ? { Authorization: `Bearer ${state.token}` } : {}),
            ...(options.headers || {}),
        },
    });

    const body = await response.json().catch(() => ({}));

    if (!response.ok) {
        throw new Error(body.message || 'Request failed');
    }

    return body;
};

const setAuthMode = (mode) => {
    state.mode = mode;
    const isSignup = mode === 'signup';
    elements.signinTab.classList.toggle('active', !isSignup);
    elements.signupTab.classList.toggle('active', isSignup);
    elements.nameField.classList.toggle('hidden', !isSignup);
    elements.nameInput.required = isSignup;
    elements.authButton.textContent = isSignup ? 'Create account' : 'Sign in';
    elements.passwordInput.autocomplete = isSignup ? 'new-password' : 'current-password';
    setMessage(elements.authMessage);
};

const toggleViews = (signedIn) => {
    elements.authView.classList.toggle('hidden', signedIn);
    elements.appView.classList.toggle('hidden', !signedIn);
    elements.signoutButton.classList.toggle('hidden', !signedIn);
};

const saveToken = (token) => {
    state.token = token;
    localStorage.setItem('subTrackerToken', token);
};

const clearSession = () => {
    state.token = null;
    state.user = null;
    state.subscriptions = [];
    localStorage.removeItem('subTrackerToken');
    toggleViews(false);
};

const loadMe = async () => {
    const body = await api('/api/v1/auth/me');
    state.user = body.data.user;
};

const loadSubscriptions = async () => {
    const query = elements.statusFilter.value ? `?status=${encodeURIComponent(elements.statusFilter.value)}` : '';
    const body = await api(`/api/v1/subscriptions${query}`);
    state.subscriptions = body.data.subscriptions;
    renderDashboard();
};

const renderDashboard = () => {
    const active = state.subscriptions.filter((item) => item.status === 'Active');
    const monthly = active.reduce((sum, item) => sum + monthlyValue(item), 0);
    const next = active
        .filter((item) => item.renewalDate)
        .sort((a, b) => new Date(a.renewalDate) - new Date(b.renewalDate))[0];

    elements.monthlySpend.textContent = formatMoney(monthly, active[0]?.currency || 'USD');
    elements.activeCount.textContent = String(active.length);
    elements.nextRenewal.textContent = next ? formatDate(next.renewalDate) : 'None';
    elements.welcomeText.textContent = state.user ? `Signed in as ${state.user.name}` : '';

    if (!state.subscriptions.length) {
        elements.subscriptionList.innerHTML = '<div class="empty">No subscriptions here yet. Add your first plan from the form.</div>';
        return;
    }

    elements.subscriptionList.innerHTML = state.subscriptions.map((subscription) => `
        <article class="subscription-card" data-id="${subscription._id}">
            <div>
                <h3>${escapeHtml(subscription.name)}</h3>
                <div class="meta">
                    <span>${formatMoney(subscription.price, subscription.currency)} ${subscription.frequency.toLowerCase()}</span>
                    <span>${escapeHtml(subscription.category)}</span>
                    <span>Renews ${formatDate(subscription.renewalDate)}</span>
                    <span>${escapeHtml(subscription.paymentMethod)}</span>
                    <span class="badge ${subscription.status === 'Active' ? '' : 'warn'}">${subscription.status}</span>
                </div>
            </div>
            <div class="card-actions">
                <button class="ghost" data-action="edit" type="button">Edit</button>
                <button class="ghost" data-action="cancel" type="button">Cancel</button>
                <button class="danger" data-action="delete" type="button">Delete</button>
            </div>
        </article>
    `).join('');
};

const escapeHtml = (value = '') => String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');

const resetSubscriptionForm = () => {
    elements.subscriptionForm.reset();
    elements.subscriptionId.value = '';
    elements.formTitle.textContent = 'Add subscription';
    elements.saveButton.textContent = 'Save subscription';
    elements.resetFormButton.classList.add('hidden');
    fields.startDate.value = today();
    fields.status.value = 'Active';
    setMessage(elements.formMessage);
};

const fillSubscriptionForm = (subscription) => {
    elements.subscriptionId.value = subscription._id;
    elements.formTitle.textContent = 'Edit subscription';
    elements.saveButton.textContent = 'Update subscription';
    elements.resetFormButton.classList.remove('hidden');

    fields.name.value = subscription.name;
    fields.price.value = subscription.price;
    fields.currency.value = subscription.currency;
    fields.frequency.value = subscription.frequency;
    fields.category.value = subscription.category;
    fields.paymentMethod.value = subscription.paymentMethod;
    fields.startDate.value = toInputDate(subscription.startDate);
    fields.renewalDate.value = toInputDate(subscription.renewalDate);
    fields.status.value = subscription.status;
    setMessage(elements.formMessage);
    elements.subscriptionForm.scrollIntoView({ behavior: 'smooth', block: 'start' });
};

const readSubscriptionForm = () => {
    const payload = {
        name: fields.name.value.trim(),
        price: Number(fields.price.value),
        currency: fields.currency.value,
        frequency: fields.frequency.value,
        category: fields.category.value,
        paymentMethod: fields.paymentMethod.value.trim(),
        status: fields.status.value,
        startDate: fields.startDate.value,
    };

    if (fields.renewalDate.value) {
        payload.renewalDate = fields.renewalDate.value;
    }

    return payload;
};

elements.signinTab.addEventListener('click', () => setAuthMode('signin'));
elements.signupTab.addEventListener('click', () => setAuthMode('signup'));

elements.authForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    setMessage(elements.authMessage, 'Working...');

    try {
        const payload = {
            email: elements.emailInput.value.trim(),
            password: elements.passwordInput.value,
            ...(state.mode === 'signup' ? { name: elements.nameInput.value.trim() } : {}),
        };
        const endpoint = state.mode === 'signup' ? '/api/v1/auth/sign-up' : '/api/v1/auth/sign-in';
        const body = await api(endpoint, {
            method: 'POST',
            body: JSON.stringify(payload),
        });

        saveToken(body.data.token);
        state.user = body.data.user;
        toggleViews(true);
        resetSubscriptionForm();
        await loadSubscriptions();
    } catch (error) {
        setMessage(elements.authMessage, error.message, true);
    }
});

elements.signoutButton.addEventListener('click', async () => {
    try {
        await api('/api/v1/auth/sign-out', { method: 'POST' });
    } catch {
        // Local sign-out still clears an expired or invalid session.
    }
    clearSession();
});

elements.subscriptionForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    setMessage(elements.formMessage, 'Saving...');

    try {
        const id = elements.subscriptionId.value;
        await api(id ? `/api/v1/subscriptions/${id}` : '/api/v1/subscriptions', {
            method: id ? 'PUT' : 'POST',
            body: JSON.stringify(readSubscriptionForm()),
        });
        resetSubscriptionForm();
        await loadSubscriptions();
        setMessage(elements.formMessage, 'Saved.');
    } catch (error) {
        setMessage(elements.formMessage, error.message, true);
    }
});

elements.subscriptionList.addEventListener('click', async (event) => {
    const button = event.target.closest('button[data-action]');
    if (!button) return;

    const card = button.closest('.subscription-card');
    const subscription = state.subscriptions.find((item) => item._id === card.dataset.id);
    const action = button.dataset.action;

    if (action === 'edit') {
        fillSubscriptionForm(subscription);
        return;
    }

    try {
        if (action === 'cancel') {
            await api(`/api/v1/subscriptions/${subscription._id}/cancel`, { method: 'PUT' });
        }

        if (action === 'delete') {
            await api(`/api/v1/subscriptions/${subscription._id}`, { method: 'DELETE' });
        }

        await loadSubscriptions();
    } catch (error) {
        setMessage(elements.formMessage, error.message, true);
    }
});

elements.resetFormButton.addEventListener('click', resetSubscriptionForm);
elements.statusFilter.addEventListener('change', loadSubscriptions);

const boot = async () => {
    fields.startDate.max = today();
    resetSubscriptionForm();

    if (!state.token) {
        toggleViews(false);
        return;
    }

    try {
        await loadMe();
        toggleViews(true);
        await loadSubscriptions();
    } catch {
        clearSession();
    }
};

boot();
