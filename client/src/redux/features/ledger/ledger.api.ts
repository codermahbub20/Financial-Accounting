// filepath: client/src/redux/features/Ledger/ledger.api.ts

import { baseApi } from "../../api/baseApi";

const ledgerApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getAllLedgers: builder.query({
      query: () => ({
        url: "ledgers",
        method: "GET",
      }),
    }),

    createLedger: builder.mutation({
      query: (payload) => ({
        url: "ledgers",
        method: "POST",
        body: payload,
      }),
    }),

    updateLedger: builder.mutation({
      query: ({ id, ...payload }) => ({
        url: `ledgers/${id}`,
        method: "PATCH",
        body: payload,
      }),
    }),

    deleteLedger: builder.mutation({
      query: (id) => ({
        url: `ledgers/${id}`,
        method: "DELETE",
      }),
    }),
  }),
});

export const {
  useGetAllLedgersQuery,
  useCreateLedgerMutation,
  useUpdateLedgerMutation,
  useDeleteLedgerMutation,
} = ledgerApi;
