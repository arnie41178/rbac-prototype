"use client"
import { useContext, useEffect, useRef, useState } from "react"
import { PaginatorComponent } from "@/components/common/paginatorComponent"
import { useAddUser, useDeleteUsers, useGetUsers, useUpdateUser } from "@/controllers/API/queries/auth"
import { CustomLoader } from "@/customization/components/custom-loader"
import { IconComponent } from "../../components/common/genericIconComponent"
import { ShadTooltip } from "../../components/common/shadTooltipComponent"
import { Button } from "../../components/ui/button"
import { CheckBoxDiv } from "../../components/ui/checkbox"
import { Input } from "../../components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../../components/ui/table"
import {
  USER_ADD_ERROR_ALERT,
  USER_ADD_SUCCESS_ALERT,
  USER_DEL_ERROR_ALERT,
  USER_DEL_SUCCESS_ALERT,
  USER_EDIT_ERROR_ALERT,
  USER_EDIT_SUCCESS_ALERT,
} from "../../constants/alerts_constants"
import { ADMIN_HEADER_DESCRIPTION, ADMIN_HEADER_TITLE } from "../../constants/constants"
import { AuthContext } from "../../contexts/authContext"
import { ConfirmationModal } from "../../modals/confirmationModal"
import { UserManagementModal } from "../../modals/userManagementModal"
import { useAlertStore } from "../../stores/alertStore"

export default function AdminPage() {
  const { userData } = useContext(AuthContext)
  const [inputValue, setInputValue] = useState("")
  const [size, setSize] = useState(10)
  const [index, setIndex] = useState(0)
  const [totalRowsCount, setTotalRowsCount] = useState(0)
  const [filterUserList, setFilterUserList] = useState([])
  const userList = useRef([])

  const { data, isPending, isIdle } = useGetUsers()
  const { mutate: addUser } = useAddUser()
  const { mutate: updateUser } = useUpdateUser()
  const { mutate: deleteUsers } = useDeleteUsers()
  const setSuccessData = useAlertStore((state) => state.setSuccessData)
  const setErrorData = useAlertStore((state) => state.setErrorData)

  useEffect(() => {
    if (data) {
      userList.current = data
      setFilterUserList(data)
      setTotalRowsCount(data.length)
    }
  }, [data])

  const handleFilterUsers = (value: string) => {
    setInputValue(value)
    if (value.length > 0) {
      const filtered = userList.current.filter((user: any) => user.username.toLowerCase().includes(value.toLowerCase()))
      setFilterUserList(filtered)
    } else {
      setFilterUserList(userList.current)
    }
  }

  const handleNewUser = (user: any) => {
    addUser(user, {
      onSuccess: () => {
        setSuccessData({ title: USER_ADD_SUCCESS_ALERT })
      },
      onError: (error: any) => {
        setErrorData({
          title: USER_ADD_ERROR_ALERT,
          list: [error.response?.data?.detail || "Unknown error"],
        })
      },
    })
  }

  const handleEditUser = (index: number, user: any) => {
    updateUser(user, {
      onSuccess: () => {
        setSuccessData({ title: USER_EDIT_SUCCESS_ALERT })
      },
      onError: (error: any) => {
        setErrorData({
          title: USER_EDIT_ERROR_ALERT,
          list: [error.response?.data?.detail || "Unknown error"],
        })
      },
    })
  }

  const handleDeleteUser = (userId: string) => {
    deleteUsers(
      { user_ids: [userId] },
      {
        onSuccess: () => {
          setSuccessData({ title: USER_DEL_SUCCESS_ALERT })
        },
        onError: (error: any) => {
          setErrorData({
            title: USER_DEL_ERROR_ALERT,
            list: [error.response?.data?.detail || "Unknown error"],
          })
        },
      },
    )
  }

  const handleChangePagination = (pageIndex: number, pageSize: number) => {
    setIndex(pageIndex)
    setSize(pageSize)
  }

  return (
    <>
      {userData && (
        <div className="admin-page-panel flex h-full flex-col pb-8">
          <div className="main-page-nav-arrangement">
            <span className="main-page-nav-title">
              <IconComponent name="Shield" className="w-6" />
              {ADMIN_HEADER_TITLE}
            </span>
          </div>
          <span className="admin-page-description-text">{ADMIN_HEADER_DESCRIPTION}</span>
          <div className="flex w-full justify-between px-4">
            <div className="flex w-96 items-center gap-4">
              <Input
                placeholder="Search Username"
                value={inputValue}
                onChange={(e) => handleFilterUsers(e.target.value)}
              />
              {inputValue.length > 0 ? (
                <div
                  className="cursor-pointer"
                  onClick={() => {
                    setInputValue("")
                    setFilterUserList(userList.current)
                  }}
                >
                  <IconComponent name="X" className="w-6 text-foreground" />
                </div>
              ) : (
                <div>
                  <IconComponent name="Search" className="w-6 text-foreground" />
                </div>
              )}
            </div>
            <div>
              <UserManagementModal
                title="New User"
                titleHeader="Add a new user"
                cancelText="Cancel"
                confirmationText="Save"
                icon="UserPlus2"
                onConfirm={(index, user) => handleNewUser(user)}
                asChild
              >
                <Button variant="primary">New User</Button>
              </UserManagementModal>
            </div>
          </div>
          {isPending || isIdle ? (
            <div className="flex h-full w-full items-center justify-center">
              <CustomLoader remSize={12} />
            </div>
          ) : (
            <div>
              <Table className="table-fixed outline-1">
                <TableHeader className={isPending ? "isPending" : ""}>
                  <TableRow>
                    <TableHead className="h-10">Id</TableHead>
                    <TableHead className="h-10">Username</TableHead>
                    <TableHead className="h-10">Active</TableHead>
                    <TableHead className="h-10">Superuser</TableHead>
                    <TableHead className="h-10">Created At</TableHead>
                    <TableHead className="h-10">Updated At</TableHead>
                    <TableHead className="h-10 w-[100px] text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filterUserList.slice(index * size, (index + 1) * size).map((user: any) => (
                    <TableRow key={user.id}>
                      <TableCell className="truncate py-2 font-medium">
                        <ShadTooltip content={user.id}>
                          <span className="cursor-default">{user.id}</span>
                        </ShadTooltip>
                      </TableCell>
                      <TableCell className="truncate py-2">
                        <ShadTooltip content={user.username}>
                          <span className="cursor-default">{user.username}</span>
                        </ShadTooltip>
                      </TableCell>
                      <TableCell className="relative left-1 truncate py-2 text-align-last-left">
                        <CheckBoxDiv checked={user.is_active} disabled />
                      </TableCell>
                      <TableCell className="relative left-1 truncate py-2 text-align-last-left">
                        <CheckBoxDiv checked={user.is_superuser} disabled />
                      </TableCell>
                      <TableCell className="truncate py-2">{new Date(user.create_at).toLocaleString()}</TableCell>
                      <TableCell className="truncate py-2">{new Date(user.updated_at).toLocaleString()}</TableCell>
                      <TableCell className="py-2 text-right">
                        <div className="flex justify-end gap-2">
                          <UserManagementModal
                            title="Edit User"
                            titleHeader="Edit user details"
                            cancelText="Cancel"
                            confirmationText="Save"
                            icon="UserPen"
                            user={user}
                            onConfirm={(idx, updatedUser) => handleEditUser(idx, updatedUser)}
                            asChild
                          >
                            <Button variant="ghost" size="sm">
                              <IconComponent name="Pencil" className="w-4" />
                            </Button>
                          </UserManagementModal>
                          <ConfirmationModal
                            title="Delete User"
                            description="Are you sure you want to delete this user?"
                            onConfirm={() => handleDeleteUser(user.id)}
                          >
                            <Button variant="ghost" size="sm">
                              <IconComponent name="Trash2" className="w-4" />
                            </Button>
                          </ConfirmationModal>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              <PaginatorComponent
                pageIndex={index}
                pageSize={size}
                totalRowsCount={totalRowsCount}
                paginate={handleChangePagination}
              />
            </div>
          )}
        </div>
      )}
    </>
  )
}
