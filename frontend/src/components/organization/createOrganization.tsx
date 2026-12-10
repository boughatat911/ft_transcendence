import { AuthContext } from '@/contexts/AuthContext';
import { redirect, RedirectType, useRouter } from 'next/navigation';
import { type FormEvent, useContext, useState } from 'react';
import Logo from '../logo/logo';
import { useApiCall } from '@/lib/APICall';

const validatePhoneField = (phoneValue: string): string | undefined => {
    const trimmed = phoneValue.trim();
    if (trimmed.length === 0) return undefined;
    if (trimmed.length !== 13) return 'Enter a valid phone number, example: +212XXXXXXXXX';
    const regionPhone = trimmed.slice(0, 4);
    const numbers = trimmed.slice(4, trimmed.length);
    if (regionPhone !== '+212' || !/^\d{9}$/.test(numbers)) return 'Enter a valid phone number, example: +212XXXXXXXXX';
    return undefined;
};

const validateDisplayName = (name: string): string | undefined => {
    const trimmed = name.trim();
    if (trimmed.length === 0) return "Display name is required";
    if (trimmed.length < 2) return "Display name must have at least 2 characters";
    if (/\s{2,}/.test(name)) return "Display name should not contain multiple consecutive spaces";
    if (name !== trimmed) return "Display name should not have leading or trailing spaces";
    return undefined;
  };

export default function CreateOrganizationPage() {
    type OrganizationForm = {
        organization_name: string;
        phoneNumber: string;
        city: string;
        address: string;
    };

    const route = useRouter();
    const { authUser, setAuthUser, setHasOrg } = useContext(AuthContext);

    const [form, setForm] = useState<OrganizationForm>({
        organization_name: '',
        phoneNumber: '',
        city: '',
        address: ''
    });

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const apiCall = useApiCall();

    function handleChange(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) {
        const { name, value } = e.target;

        setForm((prev) => ({
            ...prev,
            [name]: value
        }));
    }

    async function handleSubmit(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setError('');

        const organizationName = form.organization_name;
        const businessNameError = validateDisplayName(organizationName);
        const phoneNumber = form.phoneNumber.trim();
        const city = form.city.trim();
        const address = form.address.trim();

        // if (organizationName.length < 6 || organizationName.length > 50) {
        //     setError('Organization name must be between 6 and 50 characters.');
        //     return;
        // }

        if (businessNameError) {
            setError(businessNameError);
            return;
        }

        if (!phoneNumber || !city || !address) {
            setError('please fill in all required fields.');
            return;
        }

        const phoneError = validatePhoneField(phoneNumber);
        if (phoneError) {
            setError(phoneError);
            return;
        }

        setLoading(true);

        try {
            const response = await apiCall('/api/organization/create', {
                method: 'POST',
                credentials: 'include',
                headers: {
                    'content-type': 'application/json'
                },
                body: JSON.stringify({
                    organization_name: organizationName,
                    phoneNumber,
                    city,
                    address
                })
            });

            const data = await response.json();

            if (!response.ok) {
                const message = Array.isArray(data.message) ? data.message.join(', ') : data.message;

                throw new Error(message || 'Failed to create organization.');
            }

            setAuthUser({ ...authUser, organization_id: data.NewOrganizationId });
            setHasOrg(true);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Something went rong, please try again');
        } finally {
            setLoading(false);
        }
    }

    return (
        <main className="min-h-screen bg-[#F8F9FC] px-4 py-10">
            <div className="mx-auto w-full max-w-xl">
                <div className="mb-8 text-center">
                    <Logo collapsed={false} theme="light" />

                    <h1 className="text-3xl font-bold text-[#141827]">Set up your organization</h1>

                    <p className="mt-3 text-sm text-slate-500">
                        Tell us a little about your business to get started with SellerFlow.
                    </p>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
                    <div className="mb-7">
                        <h2 className="text-lg font-semibold text-[#141827]">Business information</h2>

                        <p className="mt-1 text-sm text-slate-500">Complete these details to create your workspace.</p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-5">
                        {/* Organization name */}
                        <div>
                            <label
                                htmlFor="organization_name"
                                className="mb-2 block text-sm font-medium text-slate-700"
                            >
                                Organization name
                                <span className="ml-1 text-red-500">*</span>
                            </label>

                            <input
                                id="organization_name"
                                name="organization_name"
                                type="text"
                                value={form.organization_name}
                                onChange={handleChange}
                                placeholder="Enter your business name"
                                minLength={6}
                                maxLength={50}
                                required
                                className="w-full rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm text-[#141827] outline-none transition placeholder:text-slate-400 focus:border-[#5048E4] focus:ring-2 focus:ring-indigo-100"
                            />

                            <p className="mt-1.5 text-xs text-slate-400">Between 6 and 50 characters.</p>
                        </div>

                        {/* Phone number */}
                        <div>
                            <label htmlFor="phoneNumber" className="mb-2 block text-sm font-medium text-slate-700">
                                Phone number
                                <span className="ml-1 text-red-500">*</span>
                            </label>

                            <input
                                id="phoneNumber"
                                name="phoneNumber"
                                type="tel"
                                value={form.phoneNumber}
                                onChange={handleChange}
                                placeholder="e.g. +212600000000"
                                required
                                className="w-full rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm text-[#141827] outline-none transition placeholder:text-slate-400 focus:border-[#5048E4] focus:ring-2 focus:ring-indigo-100"
                            />
                        </div>

                        {/* City */}
                        <div>
                            <label htmlFor="city" className="mb-2 block text-sm font-medium text-slate-700">
                                City
                                <span className="ml-1 text-red-500">*</span>
                            </label>

                            <input
                                id="city"
                                name="city"
                                type="text"
                                value={form.city}
                                onChange={handleChange}
                                placeholder="Enter your city"
                                required
                                className="w-full rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm text-[#141827] outline-none transition placeholder:text-slate-400 focus:border-[#5048E4] focus:ring-2 focus:ring-indigo-100"
                            />
                        </div>

                        {/* Address */}
                        <div>
                            <label htmlFor="address" className="mb-2 block text-sm font-medium text-slate-700">
                                Business address
                                <span className="ml-1 text-red-500">*</span>
                            </label>

                            <textarea
                                id="address"
                                name="address"
                                value={form.address}
                                onChange={handleChange}
                                placeholder="Street address, building, etc."
                                rows={3}
                                required
                                className="w-full resize-none rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm text-[#141827] outline-none transition placeholder:text-slate-400 focus:border-[#5048E4] focus:ring-2 focus:ring-indigo-100"
                            />
                        </div>

                        {/* Error */}
                        {error && (
                            <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
                                {error}
                            </p>
                        )}

                        {/* Submit */}
                        <button
                            type="submit"
                            disabled={loading}
                            className="flex w-full items-center justify-center rounded-lg bg-[#5048E4] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#4338CA] disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {loading ? 'Creating organization...' : 'Create organization'}
                        </button>
                    </form>
                </div>

                <p className="mt-6 text-center text-xs text-slate-400">SellerFlow Manage your business in one place.</p>
            </div>
        </main>
    );
}
