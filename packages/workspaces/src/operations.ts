import { gql } from '@7dbuilder/api'

const WORKSPACE_FIELDS = gql`
  fragment WorkspaceFields on Workspace {
    id
    customerId
    name
    properties
    settings
    customization
    position
    isActive
    createdAt
    updatedAt
  }
`

export const WORKSPACES_QUERY = gql`
  query Workspaces($filter: WorkspaceFilter, $limit: Int, $offset: Int) {
    workspaces(filter: $filter, limit: $limit, offset: $offset) {
      totalCount
      items {
        ...WorkspaceFields
      }
    }
  }
  ${WORKSPACE_FIELDS}
`

export const WORKSPACE_QUERY = gql`
  query Workspace($id: ID!) {
    workspace(id: $id) {
      ...WorkspaceFields
    }
  }
  ${WORKSPACE_FIELDS}
`

export const CREATE_WORKSPACE_MUTATION = gql`
  mutation CreateWorkspace($input: CreateWorkspaceInput!) {
    createWorkspace(input: $input) {
      ...WorkspaceFields
    }
  }
  ${WORKSPACE_FIELDS}
`

export const UPDATE_WORKSPACE_MUTATION = gql`
  mutation UpdateWorkspace($id: ID!, $input: UpdateWorkspaceInput!) {
    updateWorkspace(id: $id, input: $input) {
      ...WorkspaceFields
    }
  }
  ${WORKSPACE_FIELDS}
`

export const DELETE_WORKSPACE_MUTATION = gql`
  mutation DeleteWorkspace($id: ID!) {
    deleteWorkspace(id: $id)
  }
`

export const CUSTOMER_OPTIONS_QUERY = gql`
  query WorkspaceCustomerOptions($filter: CustomerFilter, $limit: Int) {
    customers(filter: $filter, limit: $limit) {
      items {
        id
        username
        email
      }
    }
  }
`
