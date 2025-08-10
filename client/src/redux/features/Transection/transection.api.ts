import { baseApi } from "../../api/baseApi";

const transectionApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({    
    getAllTransactions: builder.query({
      query: () => ({
        url: "transactions/recent",
        method: "GET",
      }),
    }),
    createTransaction: builder.mutation({
      query: (payload) => ({
        url: "transactions",
        method: "POST",
        body: payload,
      }),
    }),
    deleteTransaction: builder.mutation({
      query: (id) => ({
        url: `transactions/${id}`,
        method: "DELETE",
      }),
    }),
  }),
});
export const { 
  useGetAllTransactionsQuery, 
  useCreateTransactionMutation, 
  useDeleteTransactionMutation 
} = transectionApi;