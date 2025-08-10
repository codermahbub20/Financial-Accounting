import { baseApi } from "../../api/baseApi";

const bankApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getAllBankAccounts: builder.query({
      query: () => ({
        url: "banks",
        method: "GET",
      }),
    }),
    createBankAccount: builder.mutation({
      query: (payload) => ({
        url: "banks",
        method: "POST",
        body: payload,
      }),
    }),
    deleteBankAccount: builder.mutation({
      query: (id) => ({
        url: `bank-accounts/${id}`,
        method: "DELETE",
      }),
    }),
  }),
});
export const { 
  useGetAllBankAccountsQuery, 
  useCreateBankAccountMutation, 
  useDeleteBankAccountMutation 
} = bankApi;